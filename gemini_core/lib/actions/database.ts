'use server';

import { getMainDbConnection } from '../db';
import type {
    AuditoriaResultado,
    AuditoriaCompleta,
    AuditoriaLPA,
    EmpleadoLPA,
    Finding,
    ProdAutonomo,
    UsuarioWeb,
} from '@/types/database';

// ==================== AUDITORÍAS ====================

export async function getAuditoriasRecientes(limit: number = 10) {
    const pool = await getMainDbConnection();
    try {
        const result = await pool.request()
            .input('limit', limit)
            .query<AuditoriaResultado>(`
        SELECT TOP (@limit) *
        FROM t_auditoriaResultados
        ORDER BY InsertDateTime DESC
      `);
        return { success: true, data: result.recordset };
    } catch (error) {
        console.error('Error fetching auditorias:', error);
        return { success: false, error: 'Error al obtener auditorías' };
    } finally {
        await pool.close();
    }
}

export async function getAuditoriasLPAPorSemana(semana: number) {
    const pool = await getMainDbConnection();
    try {
        const result = await pool.request()
            .input('semana', semana)
            .query<AuditoriaLPA>(`
        SELECT *
        FROM t_auditoriasLPA
        WHERE semana = @semana
        ORDER BY fechaInicio DESC
      `);
        return { success: true, data: result.recordset };
    } catch (error) {
        console.error('Error fetching auditorias LPA:', error);
        return { success: false, error: 'Error al obtener auditorías LPA' };
    } finally {
        await pool.close();
    }
}

export async function getAuditoriasLPAPorResponsable(idResponsable: number) {
    const pool = await getMainDbConnection();
    try {
        const result = await pool.request()
            .input('idResponsable', idResponsable)
            .query<AuditoriaLPA>(`
        SELECT *
        FROM t_auditoriasLPA
        WHERE idResponsable = @idResponsable
        ORDER BY fechaInicio DESC
      `);
        return { success: true, data: result.recordset };
    } catch (error) {
        console.error('Error fetching auditorias por responsable:', error);
        return { success: false, error: 'Error al obtener auditorías' };
    } finally {
        await pool.close();
    }
}

// ==================== FINDINGS ====================

export async function getFindingsAbiertos() {
    const pool = await getMainDbConnection();
    try {
        const result = await pool.request()
            .query<Finding>(`
        SELECT 
          id, area, depto, finding_description, responsable, startDate, dueDate, endDate,
          reject, remarks, insertUser, insertDate, EndUser, seen, closed, closeUser,
          sended, warning, vencido, tipo, puesto, semana, negocio, supervisor,
          line, operation, element, original, idResultado, email
        FROM t_findings
        WHERE closed = 0
        ORDER BY startDate DESC
      `);
        return { success: true, data: result.recordset };
    } catch (error) {
        console.error('Error fetching findings:', error);
        return { success: false, error: 'Error al obtener findings' };
    } finally {
        await pool.close();
    }
}

export async function getFindingsPorArea(area: string) {
    const pool = await getMainDbConnection();
    try {
        const result = await pool.request()
            .input('area', area)
            .query<Finding>(`
        SELECT 
          id, area, depto, finding_description, responsable, startDate, dueDate, endDate,
          reject, remarks, insertUser, insertDate, EndUser, seen, closed, closeUser,
          sended, warning, vencido, tipo, puesto, semana, negocio, supervisor,
          line, operation, element, original, idResultado, email
        FROM t_findings
        WHERE area = @area
        ORDER BY startDate DESC
      `);
        return { success: true, data: result.recordset };
    } catch (error) {
        console.error('Error fetching findings por área:', error);
        return { success: false, error: 'Error al obtener findings' };
    } finally {
        await pool.close();
    }
}

export async function getFindingsVencidos() {
    const pool = await getMainDbConnection();
    try {
        const result = await pool.request()
            .query<Finding>(`
        SELECT 
          id, area, depto, finding_description, responsable, startDate, dueDate, endDate,
          reject, remarks, insertUser, insertDate, EndUser, seen, closed, closeUser,
          sended, warning, vencido, tipo, puesto, semana, negocio, supervisor,
          line, operation, element, original, idResultado, email
        FROM t_findings
        WHERE vencido = 1 AND closed = 0
        ORDER BY dueDate ASC
      `);
        return { success: true, data: result.recordset };
    } catch (error) {
        console.error('Error fetching findings vencidos:', error);
        return { success: false, error: 'Error al obtener findings vencidos' };
    } finally {
        await pool.close();
    }
}

// ==================== EMPLEADOS ====================

export async function getEmpleadosLPA() {
    const pool = await getMainDbConnection();
    try {
        const result = await pool.request()
            .query<EmpleadoLPA>(`
        SELECT *
        FROM t_EmpleadosLPA
        WHERE Status = 'Activo'
        ORDER BY Responsable
      `);
        return { success: true, data: result.recordset };
    } catch (error) {
        console.error('Error fetching empleados LPA:', error);
        return { success: false, error: 'Error al obtener empleados' };
    } finally {
        await pool.close();
    }
}

export async function getEmpleadosPorDepartamento(departamento: string) {
    const pool = await getMainDbConnection();
    try {
        const result = await pool.request()
            .input('departamento', departamento)
            .query<EmpleadoLPA>(`
        SELECT *
        FROM t_EmpleadosLPA
        WHERE Departamento = @departamento AND Status = 'Activo'
        ORDER BY Responsable
      `);
        return { success: true, data: result.recordset };
    } catch (error) {
        console.error('Error fetching empleados por departamento:', error);
        return { success: false, error: 'Error al obtener empleados' };
    } finally {
        await pool.close();
    }
}

// ==================== PRODUCCIÓN - AUTÓNOMOS ====================

export async function getAutonomosRecientes(limit: number = 10) {
    const pool = await getMainDbConnection();
    try {
        const result = await pool.request()
            .input('limit', limit)
            .query<ProdAutonomo>(`
        SELECT TOP (@limit) *
        FROM t_prod_Autonomos
        ORDER BY insertDate DESC
      `);
        return { success: true, data: result.recordset };
    } catch (error) {
        console.error('Error fetching autónomos:', error);
        return { success: false, error: 'Error al obtener autónomos' };
    } finally {
        await pool.close();
    }
}

export async function getAutonomosPorArea(area: string) {
    const pool = await getMainDbConnection();
    try {
        const result = await pool.request()
            .input('area', area)
            .query<ProdAutonomo>(`
        SELECT *
        FROM t_prod_Autonomos
        WHERE Area = @area
        ORDER BY insertDate DESC
      `);
        return { success: true, data: result.recordset };
    } catch (error) {
        console.error('Error fetching autónomos por área:', error);
        return { success: false, error: 'Error al obtener autónomos' };
    } finally {
        await pool.close();
    }
}

// ==================== ESTADÍSTICAS ====================

export async function getEstadisticasGenerales() {
    const pool = await getMainDbConnection();
    try {
        const result = await pool.request()
            .query(`
        SELECT 
          (SELECT COUNT(*) FROM t_findings WHERE closed = 0) as findingsAbiertos,
          (SELECT COUNT(*) FROM t_findings WHERE vencido = 1 AND closed = 0) as findingsVencidos,
          (SELECT COUNT(*) FROM t_auditoriasLPA WHERE status = 'Pendiente') as auditoriasLPAPendientes,
          (SELECT COUNT(*) FROM t_EmpleadosLPA WHERE Status = 'Activo') as empleadosActivos,
          (SELECT COUNT(*) FROM t_prod_Autonomos WHERE insertDate >= DATEADD(day, -7, GETDATE())) as autonomosUltimaSemana
      `);
        return { success: true, data: result.recordset[0] };
    } catch (error) {
        console.error('Error fetching estadísticas:', error);
        return { success: false, error: 'Error al obtener estadísticas' };
    } finally {
        await pool.close();
    }
}
