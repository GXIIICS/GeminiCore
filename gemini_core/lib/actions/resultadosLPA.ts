'use server';

import { getMainDbConnection } from '../db';

// ===========================================================================================
// TYPES & INTERFACES
// ===========================================================================================

export interface FiltrosResultados {
    fecha?: string; // YYYY-MM-DD
    busqueda?: string;
}

export interface ResultadoAuditoria {
    Fecha: string;
    Usuario: string;
    HoraInicio: string;
    HoraFin: string;
    DuracionMinutos: number;
    TotalRespuestas: number;
    Completada: boolean;
    Status: 'Completada' | 'Incompleta' | 'En Progreso';
}

export interface ResumenMetricas {
    totalAuditorias: number;
    completadas: number;
    incompletas: number;
    tiempoPromedio: number;
}

// ===========================================================================================
// MAIN FUNCTIONS
// ===========================================================================================

/**
 * Get aggregated audit results for a specific date
 */
export async function getResultadosAuditoria(
    filtros: FiltrosResultados
): Promise<{ success: boolean; data?: ResultadoAuditoria[]; resumen?: ResumenMetricas; message?: string }> {
    const pool = await getMainDbConnection();

    try {
        const fechaQuery = filtros.fecha ? filtros.fecha : new Date().toISOString().split('T')[0];

        // Query to aggregate results by User for the specific date
        // We calculate Start/End time, Duration, and check against t_auditoriasCompletas
        const query = `
            WITH AuditStats AS (
                SELECT 
                    CAST(r.InsertDateTime AS DATE) as Fecha,
                    r.Usuario,
                    MIN(r.InsertDateTime) as HoraInicio,
                    MAX(r.InsertDateTime) as HoraFin,
                    DATEDIFF(MINUTE, MIN(r.InsertDateTime), MAX(r.InsertDateTime)) as DuracionMinutos,
                    COUNT(*) as TotalRespuestas
                FROM [db_kyungshin].[dbo].[t_auditoriaResultados] r
                WHERE CAST(r.InsertDateTime AS DATE) = @Fecha
                GROUP BY CAST(r.InsertDateTime AS DATE), r.Usuario
            )
            SELECT 
                s.Fecha,
                s.Usuario,
                s.HoraInicio,
                s.HoraFin,
                s.DuracionMinutos,
                s.TotalRespuestas,
                CASE WHEN c.usuario IS NOT NULL THEN 1 ELSE 0 END as EsCompletada
            FROM AuditStats s
            LEFT JOIN [db_kyungshin].[dbo].[t_auditoriasCompletas] c 
                ON s.Usuario = c.usuario 
                -- Note: Ideally we should join on date too if t_auditoriasCompletas has it, 
                -- but based on user request we join on Usuario. 
                -- Assuming t_auditoriasCompletas tracks recent completions or we trust the user logic.
            WHERE 1=1
            ${filtros.busqueda ? "AND s.Usuario LIKE @Busqueda" : ""}
            ORDER BY s.DuracionMinutos DESC
        `;

        const request = pool.request();
        request.input('Fecha', fechaQuery);

        if (filtros.busqueda) {
            request.input('Busqueda', `%${filtros.busqueda}%`);
        }

        const result = await request.query(query);

        const resultados: ResultadoAuditoria[] = result.recordset.map(row => {
            const completada = row.EsCompletada === 1;

            // Determine status
            let status: 'Completada' | 'Incompleta' | 'En Progreso' = 'Incompleta';
            if (completada) {
                status = 'Completada';
            } else if (row.DuracionMinutos < 10 && row.TotalRespuestas < 5) {
                // Heuristic: Short duration and few answers might mean just started
                status = 'En Progreso';
            }

            return {
                Fecha: new Date(row.Fecha).toISOString().split('T')[0],
                Usuario: row.Usuario,
                HoraInicio: new Date(row.HoraInicio).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                HoraFin: new Date(row.HoraFin).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                DuracionMinutos: row.DuracionMinutos,
                TotalRespuestas: row.TotalRespuestas,
                Completada: completada,
                Status: status
            };
        });

        // Calculate metrics
        const resumen: ResumenMetricas = {
            totalAuditorias: resultados.length,
            completadas: resultados.filter(r => r.Completada).length,
            incompletas: resultados.filter(r => !r.Completada).length,
            tiempoPromedio: resultados.length > 0
                ? Math.round(resultados.reduce((acc, curr) => acc + curr.DuracionMinutos, 0) / resultados.length)
                : 0
        };

        return {
            success: true,
            data: resultados,
            resumen
        };

    } catch (error: any) {
        console.error('Error in getResultadosAuditoria:', error);
        return {
            success: false,
            message: `Error al obtener resultados: ${error.message}`
        };
    } finally {
        await pool.close();
    }
}
