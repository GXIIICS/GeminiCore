'use server';

import { getMainDbConnection } from '../db';
import type { EmpleadoLPA, UsuarioWeb } from '@/types/database';

// ===========================================================================================
// CRUD OPERATIONS - Server Actions for EmpleadosLPA
// ===========================================================================================

/**
 * CREATE - Insert new EmpleadoLPA record
 */
export async function insertEmpleadoLPA(data: {
    responsable: string;
    departamento: string;
    puesto: string;
    turno: string;
    supervisor: string;
    nivel: number;
    area: string;
    numeroEmpleado: string;
    idUsuarioWeb?: number | null;
}) {
    const pool = await getMainDbConnection();
    try {
        const result = await pool.request()
            .input('Responsable', data.responsable || null)
            .input('Departamento', data.departamento || null)
            .input('Puesto', data.puesto || null)
            .input('Turno', data.turno || null)
            .input('Supervisor', data.supervisor || null)
            .input('Nivel', data.nivel > 0 ? data.nivel : null)
            .input('Area', data.area || null)
            .input('NumeroEmpleado', data.numeroEmpleado || null)
            .input('idUsuarioWeb', data.idUsuarioWeb || null)
            .query(`
                INSERT INTO [dbo].[t_EmpleadosLPA] 
                ([Responsable], [Departamento], [Puesto], [Turno], [Supervisor], 
                [Nivel], [Area], [Status], [pass], [idUsuarioWeb])
                OUTPUT INSERTED.Id
                VALUES (@Responsable, @Departamento, @Puesto, @Turno, @Supervisor, 
                @Nivel, @Area, 'ACTIVO', @NumeroEmpleado, @idUsuarioWeb)
            `);

        const newId = result.recordset[0].Id;

        return {
            success: true,
            message: 'Empleado LPA creado correctamente.',
            id: newId,
            timestamp: new Date().toISOString()
        };
    } catch (error: any) {
        console.error('Error in insertEmpleadoLPA:', error);
        return {
            success: false,
            message: `Error de base de datos: ${error.message}`,
            errorNumber: error.number,
            timestamp: new Date().toISOString()
        };
    } finally {
        await pool.close();
    }
}

/**
 * READ - Get single EmpleadoLPA record by ID
 */
export async function getEmpleadoLPAById(id: number) {
    const pool = await getMainDbConnection();
    try {
        const result = await pool.request()
            .input('id', id)
            .query(`
                SELECT e.[Id], e.[Responsable], e.[Departamento], e.[Puesto], 
                e.[Turno], e.[Supervisor], e.[Nivel], e.[Area], e.[Status], e.[pass], 
                e.[idUsuarioWeb], u.[username]
                FROM [dbo].[t_EmpleadosLPA] e
                LEFT JOIN [dbo].[t_usuarios_web] u ON e.[idUsuarioWeb] = u.[id]
                WHERE e.[Id] = @id
            `);

        if (result.recordset.length > 0) {
            const record = result.recordset[0];
            return {
                success: true,
                data: {
                    id: record.Id,
                    responsable: record.Responsable || '',
                    departamento: record.Departamento || '',
                    puesto: record.Puesto || '',
                    turno: record.Turno || '',
                    supervisor: record.Supervisor || '',
                    nivel: record.Nivel || 0,
                    area: record.Area || '',
                    status: record.Status || '',
                    numeroEmpleado: record.pass || '',
                    idUsuarioWeb: record.idUsuarioWeb,
                    username: record.username || ''
                },
                timestamp: new Date().toISOString()
            };
        } else {
            return {
                success: false,
                message: 'Registro no encontrado.',
                timestamp: new Date().toISOString()
            };
        }
    } catch (error: any) {
        console.error('Error in getEmpleadoLPAById:', error);
        return {
            success: false,
            message: `Error de base de datos: ${error.message}`,
            errorNumber: error.number,
            timestamp: new Date().toISOString()
        };
    } finally {
        await pool.close();
    }
}

/**
 * READ - Get all EmpleadosLPA records
 */
export async function getAllEmpleadosLPA() {
    const pool = await getMainDbConnection();
    try {
        const result = await pool.request()
            .query(`
                SELECT e.[Id], e.[Responsable], e.[Departamento], e.[Puesto], 
                e.[Turno], e.[Supervisor], e.[Nivel], e.[Area], e.[Status], e.[pass], 
                e.[idUsuarioWeb], u.[username]
                FROM [dbo].[t_EmpleadosLPA] e
                LEFT JOIN [dbo].[t_usuarios_web] u ON e.[idUsuarioWeb] = u.[id]
                WHERE e.[Status] = 'ACTIVO'
                ORDER BY e.[Responsable]
            `);

        const empleados = result.recordset.map(record => ({
            id: record.Id,
            responsable: record.Responsable || '',
            departamento: record.Departamento || '',
            puesto: record.Puesto || '',
            turno: record.Turno || '',
            supervisor: record.Supervisor || '',
            nivel: record.Nivel || 0,
            area: record.Area || '',
            status: record.Status || '',
            numeroEmpleado: record.pass || '',
            idUsuarioWeb: record.idUsuarioWeb,
            username: record.username || ''
        }));

        return {
            success: true,
            data: empleados,
            count: empleados.length,
            timestamp: new Date().toISOString()
        };
    } catch (error: any) {
        console.error('Error in getAllEmpleadosLPA:', error);
        return {
            success: false,
            message: `Error de base de datos: ${error.message}`,
            errorNumber: error.number,
            timestamp: new Date().toISOString()
        };
    } finally {
        await pool.close();
    }
}

/**
 * UPDATE - Update existing EmpleadoLPA record
 */
export async function updateEmpleadoLPA(id: number, data: {
    responsable: string;
    departamento: string;
    puesto: string;
    turno: string;
    supervisor: string;
    nivel: number;
    area: string;
    numeroEmpleado: string;
    idUsuarioWeb?: number | null;
}) {
    const pool = await getMainDbConnection();
    try {
        // First check if record exists
        const checkResult = await pool.request()
            .input('id', id)
            .query('SELECT COUNT(*) as count FROM [dbo].[t_EmpleadosLPA] WHERE [Id] = @id');

        if (checkResult.recordset[0].count === 0) {
            return {
                success: false,
                message: 'Registro no encontrado para actualizar.',
                timestamp: new Date().toISOString()
            };
        }

        const result = await pool.request()
            .input('id', id)
            .input('Responsable', data.responsable || null)
            .input('Departamento', data.departamento || null)
            .input('Puesto', data.puesto || null)
            .input('Turno', data.turno || null)
            .input('Supervisor', data.supervisor || null)
            .input('Nivel', data.nivel > 0 ? data.nivel : null)
            .input('Area', data.area || null)
            .input('NumeroEmpleado', data.numeroEmpleado || null)
            .input('idUsuarioWeb', data.idUsuarioWeb || null)
            .query(`
                UPDATE [dbo].[t_EmpleadosLPA] SET
                [Responsable] = @Responsable, [Departamento] = @Departamento,
                [Puesto] = @Puesto, [Turno] = @Turno, [Supervisor] = @Supervisor,
                [Nivel] = @Nivel, [Area] = @Area, [pass] = @NumeroEmpleado,
                [idUsuarioWeb] = @idUsuarioWeb
                WHERE [Id] = @id
            `);

        if (result.rowsAffected[0] > 0) {
            return {
                success: true,
                message: 'Registro actualizado correctamente.',
                rowsAffected: result.rowsAffected[0],
                timestamp: new Date().toISOString()
            };
        } else {
            return {
                success: false,
                message: 'No se pudo actualizar el registro.',
                timestamp: new Date().toISOString()
            };
        }
    } catch (error: any) {
        console.error('Error in updateEmpleadoLPA:', error);
        return {
            success: false,
            message: `Error de base de datos: ${error.message}`,
            errorNumber: error.number,
            timestamp: new Date().toISOString()
        };
    } finally {
        await pool.close();
    }
}

/**
 * DELETE - Disable EmpleadoLPA record (soft delete)
 */
export async function deleteEmpleadoLPA(id: number) {
    const pool = await getMainDbConnection();
    try {
        // First check if record exists
        const checkResult = await pool.request()
            .input('id', id)
            .query('SELECT COUNT(*) as count FROM [dbo].[t_EmpleadosLPA] WHERE [Id] = @id');

        if (checkResult.recordset[0].count === 0) {
            return {
                success: false,
                message: 'Registro no encontrado para eliminar.',
                timestamp: new Date().toISOString()
            };
        }

        // Soft delete: change status to 'BAJA'
        const result = await pool.request()
            .input('id', id)
            .query("UPDATE [dbo].[t_EmpleadosLPA] SET [Status] = 'BAJA' WHERE [Id] = @id");

        if (result.rowsAffected[0] > 0) {
            return {
                success: true,
                message: 'Registro desactivado correctamente.',
                rowsAffected: result.rowsAffected[0],
                timestamp: new Date().toISOString()
            };
        } else {
            return {
                success: false,
                message: 'No se pudo desactivar el registro.',
                timestamp: new Date().toISOString()
            };
        }
    } catch (error: any) {
        console.error('Error in deleteEmpleadoLPA:', error);
        return {
            success: false,
            message: `Error de base de datos: ${error.message}`,
            errorNumber: error.number,
            timestamp: new Date().toISOString()
        };
    } finally {
        await pool.close();
    }
}

// ===========================================================================================
// USUARIOS WEB - Server Actions for user selection
// ===========================================================================================

/**
 * Get list of available web users to associate with LPA employees
 */
export async function getUsuariosWeb() {
    const pool = await getMainDbConnection();
    try {
        const result = await pool.request()
            .query(`
                SELECT [id], [username]
                FROM [dbo].[t_usuarios_web]
                WHERE [username] IS NOT NULL AND [username] != ''
                ORDER BY [username]
            `);

        const usuarios = result.recordset.map(record => ({
            id: record.id,
            username: record.username
        }));

        return {
            success: true,
            data: usuarios,
            count: usuarios.length,
            timestamp: new Date().toISOString()
        };
    } catch (error: any) {
        console.error('Error in getUsuariosWeb:', error);
        return {
            success: false,
            message: `Error de base de datos: ${error.message}`,
            errorNumber: error.number,
            timestamp: new Date().toISOString()
        };
    } finally {
        await pool.close();
    }
}

// ===========================================================================================
// AUTOCOMPLETE METHODS - Server Actions for field suggestions
// ===========================================================================================

/**
 * Get distinct values for Responsable field
 */
export async function getDistinctResponsables() {
    const pool = await getMainDbConnection();
    try {
        const result = await pool.request()
            .query(`
                SELECT DISTINCT [Responsable] 
                FROM [dbo].[t_EmpleadosLPA] 
                WHERE [Responsable] IS NOT NULL AND [Responsable] != '' AND [Status] = 'ACTIVO' 
                ORDER BY [Responsable]
            `);

        const valores = result.recordset.map(r => r.Responsable);

        return {
            success: true,
            data: valores,
            count: valores.length,
            timestamp: new Date().toISOString()
        };
    } catch (error: any) {
        console.error('Error in getDistinctResponsables:', error);
        return {
            success: false,
            message: `Error: ${error.message}`,
            timestamp: new Date().toISOString()
        };
    } finally {
        await pool.close();
    }
}

/**
 * Get distinct values for Departamento field
 */
export async function getDistinctDepartamentos() {
    const pool = await getMainDbConnection();
    try {
        const result = await pool.request()
            .query(`
                SELECT DISTINCT [Departamento] 
                FROM [dbo].[t_EmpleadosLPA] 
                WHERE [Departamento] IS NOT NULL AND [Departamento] != '' AND [Status] = 'ACTIVO' 
                ORDER BY [Departamento]
            `);

        const valores = result.recordset.map(r => r.Departamento);

        return {
            success: true,
            data: valores,
            count: valores.length,
            timestamp: new Date().toISOString()
        };
    } catch (error: any) {
        console.error('Error in getDistinctDepartamentos:', error);
        return {
            success: false,
            message: `Error: ${error.message}`,
            timestamp: new Date().toISOString()
        };
    } finally {
        await pool.close();
    }
}

/**
 * Get distinct values for Puesto field
 */
export async function getDistinctPuestos() {
    const pool = await getMainDbConnection();
    try {
        const result = await pool.request()
            .query(`
                SELECT DISTINCT [Puesto] 
                FROM [dbo].[t_EmpleadosLPA] 
                WHERE [Puesto] IS NOT NULL AND [Puesto] != '' AND [Status] = 'ACTIVO' 
                ORDER BY [Puesto]
            `);

        const valores = result.recordset.map(r => r.Puesto);

        return {
            success: true,
            data: valores,
            count: valores.length,
            timestamp: new Date().toISOString()
        };
    } catch (error: any) {
        console.error('Error in getDistinctPuestos:', error);
        return {
            success: false,
            message: `Error: ${error.message}`,
            timestamp: new Date().toISOString()
        };
    } finally {
        await pool.close();
    }
}

/**
 * Get distinct values for Turno field
 */
export async function getDistinctTurnos() {
    const pool = await getMainDbConnection();
    try {
        const result = await pool.request()
            .query(`
                SELECT DISTINCT [Turno] 
                FROM [dbo].[t_EmpleadosLPA] 
                WHERE [Turno] IS NOT NULL AND [Turno] != '' AND [Status] = 'ACTIVO' 
                ORDER BY [Turno]
            `);

        const valores = result.recordset.map(r => r.Turno);

        return {
            success: true,
            data: valores,
            count: valores.length,
            timestamp: new Date().toISOString()
        };
    } catch (error: any) {
        console.error('Error in getDistinctTurnos:', error);
        return {
            success: false,
            message: `Error: ${error.message}`,
            timestamp: new Date().toISOString()
        };
    } finally {
        await pool.close();
    }
}

/**
 * Get distinct values for Supervisor field
 */
export async function getDistinctSupervisores() {
    const pool = await getMainDbConnection();
    try {
        const result = await pool.request()
            .query(`
                SELECT DISTINCT [Supervisor] 
                FROM [dbo].[t_EmpleadosLPA] 
                WHERE [Supervisor] IS NOT NULL AND [Supervisor] != '' AND [Status] = 'ACTIVO' 
                ORDER BY [Supervisor]
            `);

        const valores = result.recordset.map(r => r.Supervisor);

        return {
            success: true,
            data: valores,
            count: valores.length,
            timestamp: new Date().toISOString()
        };
    } catch (error: any) {
        console.error('Error in getDistinctSupervisores:', error);
        return {
            success: false,
            message: `Error: ${error.message}`,
            timestamp: new Date().toISOString()
        };
    } finally {
        await pool.close();
    }
}

/**
 * Get distinct values for Area field
 */
export async function getDistinctAreas() {
    const pool = await getMainDbConnection();
    try {
        const result = await pool.request()
            .query(`
                SELECT DISTINCT [Area] 
                FROM [dbo].[t_EmpleadosLPA] 
                WHERE [Area] IS NOT NULL AND [Area] != '' AND [Status] = 'ACTIVO' 
                ORDER BY [Area]
            `);

        const valores = result.recordset.map(r => r.Area);

        return {
            success: true,
            data: valores,
            count: valores.length,
            timestamp: new Date().toISOString()
        };
    } catch (error: any) {
        console.error('Error in getDistinctAreas:', error);
        return {
            success: false,
            message: `Error: ${error.message}`,
            timestamp: new Date().toISOString()
        };
    } finally {
        await pool.close();
    }
}

// ===========================================================================================
// ADDITIONAL HELPER METHODS
// ===========================================================================================

/**
 * Test database connection
 */
export async function testConnection() {
    const pool = await getMainDbConnection();
    try {
        const result = await pool.request()
            .query("SELECT COUNT(*) as count FROM [dbo].[t_EmpleadosLPA] WHERE [Status] = 'ACTIVO'");

        return {
            success: true,
            message: 'Conexión exitosa a la base de datos.',
            recordCount: result.recordset[0].count,
            timestamp: new Date().toISOString()
        };
    } catch (error: any) {
        console.error('Error in testConnection:', error);
        return {
            success: false,
            message: `Error de conexión: ${error.message}`,
            timestamp: new Date().toISOString()
        };
    } finally {
        await pool.close();
    }
}
