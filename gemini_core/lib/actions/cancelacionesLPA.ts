'use server';

import { getMainDbConnection } from '../db';

// ===========================================================================================
// TYPES & INTERFACES
// ===========================================================================================

export interface FiltrosCancelaciones {
    fechaInicio?: string;
    fechaFin?: string;
    semana?: string;
    area?: string;
    turno?: string;
    busqueda?: string;
}

export interface Cancelacion {
    ID: number;
    Usuario: string;
    Turno: string;
    Semana: string;
    Operacion: string;
    Area: string;
    nivelAudRes: string;
    Status: number;
    statusTexto: string;
    statusClase: string;
}

export interface ResultadoPaginadoCancelaciones {
    data: Cancelacion[];
    total: number;
    pagina: number;
    totalPaginas: number;
    itemsPorPagina: number;
}

// ===========================================================================================
// CONSTANTS
// ===========================================================================================

const ITEMS_POR_PAGINA = 10;

// ===========================================================================================
// MAIN FUNCTIONS
// ===========================================================================================

/**
 * Get paginated cancellations with filters
 * Status: 2 = Pendiente (Aprobar), 4 = Aprobada, 5 = Rechazada
 */
export async function getCancelaciones(
    filtros: FiltrosCancelaciones,
    pagina: number = 1
): Promise<{ success: boolean; data?: ResultadoPaginadoCancelaciones; message?: string }> {
    const pool = await getMainDbConnection();

    try {
        const offset = (pagina - 1) * ITEMS_POR_PAGINA;
        const whereClause = construirFiltros(filtros);

        // Count query
        const countQuery = `
            SELECT COUNT(*) as total 
            FROM [db_kyungshin].[dbo].[t_auditoriaResultados] 
            ${whereClause}
        `;

        const countRequest = pool.request();
        agregarParametrosFiltros(countRequest, filtros);
        const countResult = await countRequest.query(countQuery);
        const total = countResult.recordset[0].total;

        // Data query with pagination
        const query = `
            SELECT [ID], [Usuario], [Turno], [Semana], [Operacion], [Area], 
                   [nivelAudRes], [Status]
            FROM [db_kyungshin].[dbo].[t_auditoriaResultados]
            ${whereClause}
            ORDER BY [ID] DESC
            OFFSET @offset ROWS 
            FETCH NEXT @pageSize ROWS ONLY
        `;

        const dataRequest = pool.request();
        agregarParametrosFiltros(dataRequest, filtros);
        dataRequest.input('offset', offset);
        dataRequest.input('pageSize', ITEMS_POR_PAGINA);

        const dataResult = await dataRequest.query(query);

        // Process results and add status info
        const cancelaciones: Cancelacion[] = dataResult.recordset.map(record => {
            const { statusTexto, statusClase } = determinarEstado(record.Status);

            return {
                ID: record.ID,
                Usuario: record.Usuario || 'N/A',
                Turno: record.Turno || 'N/A',
                Semana: record.Semana || 'N/A',
                Operacion: record.Operacion || 'N/A',
                Area: record.Area || 'N/A',
                nivelAudRes: record.nivelAudRes || 'N/A',
                Status: record.Status || 0,
                statusTexto,
                statusClase
            };
        });

        const totalPaginas = Math.ceil(total / ITEMS_POR_PAGINA);

        return {
            success: true,
            data: {
                data: cancelaciones,
                total,
                pagina,
                totalPaginas,
                itemsPorPagina: ITEMS_POR_PAGINA
            }
        };

    } catch (error: any) {
        console.error('Error in getCancelaciones:', error);
        return {
            success: false,
            message: `Error al obtener cancelaciones: ${error.message}`
        };
    } finally {
        await pool.close();
    }
}

/**
 * Get single cancellation by ID with full details
 */
export async function getCancelacionById(id: number) {
    const pool = await getMainDbConnection();

    try {
        const result = await pool.request()
            .input('id', id)
            .query(`
                SELECT [ID], [Usuario], [Turno], [Semana], [Operacion], [Area], 
                       [nivelAudRes], [Status], [InsertDateTime], [Linea]
                FROM [db_kyungshin].[dbo].[t_auditoriaResultados]
                WHERE [ID] = @id
            `);

        if (result.recordset.length === 0) {
            return {
                success: false,
                message: 'Cancelación no encontrada'
            };
        }

        const record = result.recordset[0];
        const { statusTexto, statusClase } = determinarEstado(record.Status);

        return {
            success: true,
            data: {
                ...record,
                statusTexto,
                statusClase
            }
        };

    } catch (error: any) {
        console.error('Error in getCancelacionById:', error);
        return {
            success: false,
            message: `Error al obtener cancelación: ${error.message}`
        };
    } finally {
        await pool.close();
    }
}

// ===========================================================================================
// HELPER FUNCTIONS
// ===========================================================================================

/**
 * Build WHERE clause based on filters
 */
function construirFiltros(filtros: FiltrosCancelaciones): string {
    const condiciones: string[] = [];

    // Base filter: only cancellations (Status IN 2, 4, 5)
    condiciones.push("[Status] IN (2, 4, 5)");

    // Date range filters
    if (filtros.fechaInicio) {
        condiciones.push("[InsertDateTime] >= @fechaInicio");
    }

    if (filtros.fechaFin) {
        condiciones.push("[InsertDateTime] <= @fechaFin");
    }

    // Week filter
    if (filtros.semana) {
        condiciones.push("[Semana] = @semana");
    }

    // Area filter
    if (filtros.area) {
        condiciones.push("[Area] = @area");
    }

    // Turno filter
    if (filtros.turno) {
        condiciones.push("[Turno] = @turno");
    }

    // Search filter
    if (filtros.busqueda) {
        condiciones.push("([Usuario] LIKE @busqueda OR [Operacion] LIKE @busqueda OR [Area] LIKE @busqueda OR [nivelAudRes] LIKE @busqueda)");
    }

    return condiciones.length > 0 ? `WHERE ${condiciones.join(' AND ')}` : '';
}

/**
 * Add filter parameters to SQL request
 */
function agregarParametrosFiltros(request: any, filtros: FiltrosCancelaciones) {
    if (filtros.fechaInicio) {
        const fecha = new Date(filtros.fechaInicio);
        fecha.setHours(0, 0, 0, 0);
        request.input('fechaInicio', fecha);
    }

    if (filtros.fechaFin) {
        const fecha = new Date(filtros.fechaFin);
        fecha.setHours(23, 59, 59, 999);
        request.input('fechaFin', fecha);
    }

    if (filtros.semana) {
        request.input('semana', filtros.semana);
    }

    if (filtros.area) {
        request.input('area', filtros.area);
    }

    if (filtros.turno) {
        request.input('turno', filtros.turno);
    }

    if (filtros.busqueda) {
        request.input('busqueda', `%${filtros.busqueda}%`);
    }
}

/**
 * Determine status text and CSS class
 * Status: 2 = Pendiente (Aprobar), 4 = Aprobada, 5 = Rechazada
 */
function determinarEstado(status: number): { statusTexto: string; statusClase: string } {
    switch (status) {
        case 2:
            return { statusTexto: 'Aprobar', statusClase: 'status-pendiente' };
        case 4:
            return { statusTexto: 'Aprobada', statusClase: 'status-aprobada' };
        case 5:
            return { statusTexto: 'Rechazada', statusClase: 'status-rechazada' };
        default:
            return { statusTexto: 'Cancelada', statusClase: 'status-cancelado' };
    }
}
