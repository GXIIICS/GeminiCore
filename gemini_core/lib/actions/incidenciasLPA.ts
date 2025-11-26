'use server';

import { getMainDbConnection } from '../db';
import type { Finding, FindingDetail } from '@/types/database';

// ===========================================================================================
// TYPES & INTERFACES
// ===========================================================================================

export interface FiltrosIncidencias {
    visualizacion?: 'mis_incidencias' | 'todas';
    fechaInicio?: string;
    fechaFin?: string;
    semana?: number;
    estatus?: 'closed' | 'seen' | 'warning' | 'vencido' | 'all';
    busqueda?: string;
}

export interface IncidenciaLPAExtended {
    id: number;
    area: string;
    depto: string;
    finding_description: string;
    responsable: string;
    startDate: Date;
    dueDate: Date;
    endDate: Date | null;
    remarks: string | null;
    insertUser: string;
    insertDate: Date;
    tipo: string;
    puesto: string;
    supervisor: string;
    closed: boolean;
    vencido: boolean;
    seen: boolean;
    warning: boolean;
    semana: number;
    line: string;
    operation: string;
    element: string;
    idResultado: number | null;
    tieneEvidenciasRechazadas: boolean;
    estadoTexto: string;
    estadoClase: string;
}

export interface ResultadoPaginado {
    data: IncidenciaLPAExtended[];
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
 * Get paginated incidencias LPA with filters
 */
export async function getIncidenciasLPA(
    filtros: FiltrosIncidencias,
    pagina: number = 1,
    username: string
): Promise<{ success: boolean; data?: ResultadoPaginado; message?: string }> {
    const pool = await getMainDbConnection();

    try {
        const offset = (pagina - 1) * ITEMS_POR_PAGINA;

        // Build WHERE clause
        const whereClause = construirFiltros(filtros, username);

        // Main query with pagination
        const query = `
            SELECT f.[id], f.[area], f.[depto], f.[finding_description], f.[responsable], 
                   f.[startDate], f.[dueDate], f.[endDate], f.[remarks], f.[insertUser], 
                   f.[insertDate], f.[tipo], f.[puesto], f.[supervisor], f.[closed], 
                   f.[vencido], f.[seen], f.[warning], f.[semana], f.[line], 
                   f.[operation], f.[element], f.[idResultado]
            FROM [db_kyungshin].[dbo].[t_findings] AS f
            LEFT JOIN [db_kyungshin].[dbo].[t_EmpleadosLPA] AS emp
                ON f.[responsable] = emp.[Responsable]
            INNER JOIN [db_kyungshin].[dbo].[t_auditoriaResultados] AS ar
                ON f.[idResultado] = ar.[ID]
            ${whereClause}
            ORDER BY f.[insertDate] DESC
            OFFSET @offset ROWS FETCH NEXT @pageSize ROWS ONLY
        `;

        // Count query
        const countQuery = `
            SELECT COUNT(*) as total
            FROM [db_kyungshin].[dbo].[t_findings] AS f
            LEFT JOIN [db_kyungshin].[dbo].[t_EmpleadosLPA] AS emp
                ON f.[responsable] = emp.[Responsable]
            INNER JOIN [db_kyungshin].[dbo].[t_auditoriaResultados] AS ar
                ON f.[idResultado] = ar.[ID]
            ${whereClause}
        `;

        // Get total count
        const countRequest = pool.request();
        agregarParametrosFiltros(countRequest, filtros, username);
        const countResult = await countRequest.query(countQuery);
        const total = countResult.recordset[0].total;

        // Get paginated data
        const dataRequest = pool.request();
        agregarParametrosFiltros(dataRequest, filtros, username);
        dataRequest.input('offset', offset);
        dataRequest.input('pageSize', ITEMS_POR_PAGINA);

        const dataResult = await dataRequest.query(query);

        // Process results and add extended info
        const incidenciasExtended: IncidenciaLPAExtended[] = await Promise.all(
            dataResult.recordset.map(async (record) => {
                const tieneEvidenciasRechazadas = await verificarEvidenciasRechazadas(record.id);
                const { estadoTexto, estadoClase } = determinarEstado(record, tieneEvidenciasRechazadas);

                return {
                    id: record.id,
                    area: record.area || 'N/A',
                    depto: record.depto || 'N/A',
                    finding_description: record.finding_description || '',
                    responsable: record.responsable || '',
                    startDate: record.startDate,
                    dueDate: record.dueDate,
                    endDate: record.endDate,
                    remarks: record.remarks,
                    insertUser: record.insertUser || '',
                    insertDate: record.insertDate,
                    tipo: record.tipo || '',
                    puesto: record.puesto || '',
                    supervisor: record.supervisor || '',
                    closed: record.closed || false,
                    vencido: record.vencido || false,
                    seen: record.seen || false,
                    warning: record.warning || false,
                    semana: record.semana || 0,
                    line: record.line || 'N/A',
                    operation: record.operation || 'N/A',
                    element: record.element || '',
                    idResultado: record.idResultado,
                    tieneEvidenciasRechazadas,
                    estadoTexto,
                    estadoClase
                };
            })
        );

        const totalPaginas = Math.ceil(total / ITEMS_POR_PAGINA);

        return {
            success: true,
            data: {
                data: incidenciasExtended,
                total,
                pagina,
                totalPaginas,
                itemsPorPagina: ITEMS_POR_PAGINA
            }
        };

    } catch (error: any) {
        console.error('Error in getIncidenciasLPA:', error);
        return {
            success: false,
            message: `Error al obtener incidencias: ${error.message}`
        };
    } finally {
        await pool.close();
    }
}

/**
 * Get single incidencia by ID
 */
export async function getIncidenciaById(id: number) {
    const pool = await getMainDbConnection();

    try {
        const result = await pool.request()
            .input('id', id)
            .query(`
                SELECT f.*, 
                       emp.[Departamento], emp.[Turno], emp.[Nivel], emp.[Area] as AreaEmpleado
                FROM [db_kyungshin].[dbo].[t_findings] AS f
                LEFT JOIN [db_kyungshin].[dbo].[t_EmpleadosLPA] AS emp
                    ON f.[responsable] = emp.[Responsable]
                WHERE f.[id] = @id
            `);

        if (result.recordset.length === 0) {
            return {
                success: false,
                message: 'Incidencia no encontrada'
            };
        }

        const record = result.recordset[0];
        const tieneEvidenciasRechazadas = await verificarEvidenciasRechazadas(id);
        const { estadoTexto, estadoClase } = determinarEstado(record, tieneEvidenciasRechazadas);

        return {
            success: true,
            data: {
                ...record,
                tieneEvidenciasRechazadas,
                estadoTexto,
                estadoClase
            }
        };

    } catch (error: any) {
        console.error('Error in getIncidenciaById:', error);
        return {
            success: false,
            message: `Error al obtener incidencia: ${error.message}`
        };
    } finally {
        await pool.close();
    }
}

/**
 * Verify if finding has rejected evidences
 */
export async function verificarEvidenciasRechazadas(findingId: number): Promise<boolean> {
    const pool = await getMainDbConnection();

    try {
        const result = await pool.request()
            .input('idFinding', findingId)
            .query(`
                SELECT COUNT(*) as count
                FROM [db_kyungshin].[dbo].[t_findings_detail]
                WHERE [idFinding] = @idFinding
                  AND [type] = 'Corrección'
                  AND [rejected] = 1
            `);

        return result.recordset[0].count > 0;

    } catch (error: any) {
        console.error('Error in verificarEvidenciasRechazadas:', error);
        return false;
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
function construirFiltros(filtros: FiltrosIncidencias, username: string): string {
    const condiciones: string[] = [];

    // Always filter by tipo LPA
    condiciones.push("f.[tipo] = @tipo");

    // Visualization filter
    if (filtros.visualizacion === 'mis_incidencias') {
        condiciones.push("emp.[idUsuarioWeb] = (SELECT id FROM [db_kyungshin].[dbo].[t_usuarios_web] WHERE username = @usuario)");
    }

    // Date filters
    if (filtros.fechaInicio) {
        condiciones.push("f.[insertDate] >= @fechaInicio");
    }

    if (filtros.fechaFin) {
        condiciones.push("f.[insertDate] <= @fechaFin");
    }

    // Week filter
    if (filtros.semana) {
        condiciones.push("f.[semana] = @semana");
    }

    // Status filter
    if (filtros.estatus && filtros.estatus !== 'all') {
        switch (filtros.estatus) {
            case 'closed':
                condiciones.push("f.[closed] = 1");
                break;
            case 'seen':
                condiciones.push("f.[seen] = 1 AND f.[closed] = 0");
                break;
            case 'warning':
                condiciones.push("f.[warning] = 1");
                break;
            case 'vencido':
                condiciones.push("f.[vencido] = 1");
                break;
        }
    }

    // Search filter
    if (filtros.busqueda) {
        condiciones.push("(f.[finding_description] LIKE @busqueda OR f.[responsable] LIKE @busqueda)");
    }

    return condiciones.length > 0 ? `WHERE ${condiciones.join(' AND ')}` : '';
}

/**
 * Add filter parameters to SQL command
 */
function agregarParametrosFiltros(
    request: any,
    filtros: FiltrosIncidencias,
    username: string
) {
    request.input('tipo', 'LPA');

    if (filtros.visualizacion === 'mis_incidencias') {
        request.input('usuario', username);
    }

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

    if (filtros.busqueda) {
        request.input('busqueda', `%${filtros.busqueda}%`);
    }
}

/**
 * Determine status text and CSS class
 */
function determinarEstado(
    record: any,
    tieneEvidenciasRechazadas: boolean
): { estadoTexto: string; estadoClase: string } {
    // Priority: Closed > Rejected Evidence > Vencido > Warning > Seen > Pending
    if (record.closed) {
        return { estadoTexto: 'Cerrado', estadoClase: 'status-cerrado' };
    }

    if (tieneEvidenciasRechazadas) {
        return { estadoTexto: 'Evidencia Rechazada', estadoClase: 'status-rechazado' };
    }

    if (record.vencido) {
        return { estadoTexto: 'Vencido', estadoClase: 'status-vencido' };
    }

    if (record.warning) {
        return { estadoTexto: 'Advertencia', estadoClase: 'status-advertencia' };
    }

    if (record.seen) {
        return { estadoTexto: 'Visto', estadoClase: 'status-visto' };
    }

    return { estadoTexto: 'Pendiente', estadoClase: 'status-pendiente' };
}
