'use server';

import { getMainDbConnection, getNominaDbConnection } from '../db';

// ===========================================================================================
// TYPES & INTERFACES
// ===========================================================================================

export interface AuditStatus {
    realizadaHoy: boolean;
    enCurso: boolean;
    tieneCancelacionHoy: boolean;
}

export interface ScheduledAudit {
    id: number;
    idResponsable: string;
    semana: number;
    area: string;
    linea: string;
    nivel: string;
    idOperacion: number;
    nombreOperacion: string;
}

export interface EmployeeValidation {
    isValid: boolean;
    nombre?: string;
    puesto?: string;
    foto?: string;
    message?: string;
}

export interface Certification {
    id: number;
    nombreCertificado: string;
    rango: string;
    fecha: string;
    fechaVence: string;
    status: string;
}

// ===========================================================================================
// MAIN FUNCTIONS
// ===========================================================================================

/**
 * Check the current status of the audit for the user
 */
export async function checkAuditStatus(username: string): Promise<{ success: boolean; data?: AuditStatus; message?: string }> {
    const pool = await getMainDbConnection();

    try {
        const today = new Date().toISOString().split('T')[0];

        // 1. Check if completed today
        const completedQuery = `
            SELECT COUNT(*) as count 
            FROM [db_kyungshin].[dbo].[t_auditoriasCompletas]
            WHERE usuario = @username 
            AND CAST(InsertDateTime AS DATE) = @today
        `;

        // 2. Check if in progress (has results but not completed)
        const inProgressQuery = `
            SELECT COUNT(*) as count
            FROM [db_kyungshin].[dbo].[t_auditoriaResultados] r
            LEFT JOIN [db_kyungshin].[dbo].[t_auditoriasCompletas] c 
                ON r.Usuario = c.usuario AND CAST(r.InsertDateTime AS DATE) = CAST(c.InsertDateTime AS DATE)
            WHERE r.Usuario = @username 
            AND CAST(r.InsertDateTime AS DATE) = @today
            AND c.usuario IS NULL
        `;

        // 3. Check for cancellation today
        const cancellationQuery = `
            SELECT COUNT(*) as count
            FROM [db_kyungshin].[dbo].[t_auditoriasLPA_canceladas]
            WHERE Usuario = @username
            AND CAST(Fecha AS DATE) = @today
        `;

        const request = pool.request();
        request.input('username', username);
        request.input('today', today);

        const [completedResult, inProgressResult, cancellationResult] = await Promise.all([
            request.query(completedQuery),
            request.query(inProgressQuery),
            request.query(cancellationQuery)
        ]);

        return {
            success: true,
            data: {
                realizadaHoy: completedResult.recordset[0].count > 0,
                enCurso: inProgressResult.recordset[0].count > 0,
                tieneCancelacionHoy: cancellationResult.recordset[0].count > 0
            }
        };

    } catch (error: any) {
        console.error('Error in checkAuditStatus:', error);
        return { success: false, message: error.message };
    } finally {
        await pool.close();
    }
}

/**
 * Get scheduled audit data for the responsible person
 */
export async function getScheduledAudit(idResponsable: string): Promise<{ success: boolean; data?: ScheduledAudit; message?: string }> {
    const pool = await getMainDbConnection();

    try {
        // Assuming we need to get the audit for the current week
        // Logic might need adjustment based on how 'Semana' is stored/calculated
        // For now, getting the latest assigned audit for the user

        const query = `
            SELECT TOP 1 
                a.id,
                a.idResponsable,
                a.semana,
                a.area,
                a.linea,
                a.nivel,
                a.idOperacion,
                o.Nombre as nombreOperacion
            FROM [db_kyungshin].[dbo].[t_auditoriasLPA] a
            LEFT JOIN [db_kyungshin].[dbo].[t_operaciones] o ON a.idOperacion = o.id
            WHERE a.idResponsable = @idResponsable
            -- AND a.semana = DATEPART(ISO_WEEK, GETDATE()) -- Optional: Filter by current week
            ORDER BY a.id DESC
        `;

        const result = await pool.request()
            .input('idResponsable', idResponsable)
            .query(query);

        if (result.recordset.length === 0) {
            return { success: false, message: 'No se encontró auditoría programada.' };
        }

        return {
            success: true,
            data: result.recordset[0]
        };

    } catch (error: any) {
        console.error('Error in getScheduledAudit:', error);
        return { success: false, message: error.message };
    } finally {
        await pool.close();
    }
}

/**
 * Validate employee in Nomina DB
 */
export async function validateEmployee(employeeNumber: string): Promise<{ success: boolean; data?: EmployeeValidation; message?: string }> {
    // Validate format: 7 digits, numeric
    if (!/^\d{7}$/.test(employeeNumber)) {
        return {
            success: false,
            message: 'El número de empleado debe tener exactamente 7 dígitos numéricos.'
        };
    }

    const pool = await getNominaDbConnection();

    try {
        const query = `
            SELECT TOP 1 Clave, Nombre, Puesto, Status, Foto
            FROM [kyunNomidad].[dbo].[nwEEmpleados]
            WHERE Clave = @clave
        `;

        const result = await pool.request()
            .input('clave', employeeNumber)
            .query(query);

        if (result.recordset.length === 0) {
            return {
                success: true,
                data: { isValid: false, message: 'Empleado no encontrado.' }
            };
        }

        const emp = result.recordset[0];

        if (emp.Status !== 'A') { // Assuming 'A' is Active
            return {
                success: true,
                data: { isValid: false, message: 'El empleado no está activo.' }
            };
        }

        return {
            success: true,
            data: {
                isValid: true,
                nombre: emp.Nombre,
                puesto: emp.Puesto,
                foto: emp.Foto // Assuming base64 or path
            }
        };

    } catch (error: any) {
        console.error('Error in validateEmployee:', error);
        return { success: false, message: `Error de conexión a Nómina: ${error.message}` };
    } finally {
        await pool.close();
    }
}

/**
 * Get employee certifications
 */
export async function getEmployeeCertifications(employeeNumber: string): Promise<{ success: boolean; data?: Certification[]; message?: string }> {
    const pool = await getMainDbConnection();

    try {
        const query = `
            SELECT 
                id,
                nombreCertificado,
                Rango as rango,
                fecha,
                fechaVence,
                CASE 
                    WHEN fechaVence < GETDATE() THEN 'Vencida'
                    ELSE 'Vigente'
                END as status
            FROM [db_kyungshin].[dbo].[t_certificados_detail]
            WHERE idEmp = @employeeNumber
            ORDER BY fechaVence DESC
        `;

        const result = await pool.request()
            .input('employeeNumber', employeeNumber)
            .query(query);

        const certs: Certification[] = result.recordset.map(row => ({
            ...row,
            fecha: new Date(row.fecha).toLocaleDateString(),
            fechaVence: new Date(row.fechaVence).toLocaleDateString()
        }));

        return {
            success: true,
            data: certs
        };

    } catch (error: any) {
        console.error('Error in getEmployeeCertifications:', error);
        return { success: false, message: error.message };
    } finally {
        await pool.close();
    }
}

/**
 * Save cancellation
 */
export async function saveCancellation(
    username: string,
    motivo: string,
    imagenBase64: string,
    idResponsable: string
): Promise<{ success: boolean; message?: string }> {
    const pool = await getMainDbConnection();

    try {
        const query = `
            INSERT INTO [db_kyungshin].[dbo].[t_auditoriasLPA_canceladas]
            (Usuario, Motivo, Imagen, Fecha, idResponsable)
            VALUES
            (@usuario, @motivo, @imagen, GETDATE(), @idResponsable)
        `;

        await pool.request()
            .input('usuario', username)
            .input('motivo', motivo)
            .input('imagen', imagenBase64)
            .input('idResponsable', idResponsable)
            .query(query);

        return { success: true, message: 'Auditoría cancelada correctamente.' };

    } catch (error: any) {
        console.error('Error in saveCancellation:', error);
        return { success: false, message: error.message };
    } finally {
        await pool.close();
    }
}

/**
 * Delete cancellation for today (to continue audit)
 */
export async function clearCancellation(username: string): Promise<{ success: boolean; message?: string }> {
    const pool = await getMainDbConnection();

    try {
        const today = new Date().toISOString().split('T')[0];

        const query = `
            DELETE FROM [db_kyungshin].[dbo].[t_auditoriasLPA_canceladas]
            WHERE Usuario = @username
            AND CAST(Fecha AS DATE) = @today
        `;

        await pool.request()
            .input('username', username)
            .input('today', today)
            .query(query);

        return { success: true };

    } catch (error: any) {
        console.error('Error in clearCancellation:', error);
        return { success: false, message: error.message };
    } finally {
        await pool.close();
    }
}
