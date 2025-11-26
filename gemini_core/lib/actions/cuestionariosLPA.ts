'use server';

import { getMainDbConnection } from '../db';
import type { QuaCuestionario } from '@/types/database';

// ===========================================================================================
// TYPES & INTERFACES
// ===========================================================================================

export interface FiltrosCuestionario {
    busqueda?: string;
    nivel?: string;
    area?: string;
    linea?: string;
    operacion?: string;
}

export interface CuestionarioFormData {
    elemento: string;
    pregunta: string;
    planes?: string;
    area: string;
    linea: string;
    operacion: string;
    // Niveles de auditoría (se convierten a string CSV)
    nivel1: boolean;
    nivel2Audit: boolean;
    nivel3Audit: boolean;
    nivel4Audit: boolean;
    // Opciones generales
    operador: boolean;
    auditor: boolean;
    identificacion: boolean;
    queja: boolean;
    // Niveles opcionales (indican si esos campos son requeridos)
    nivel2: boolean;
    nivel3: boolean;
    nivel4: boolean;
    // Campos de manufactura (indican si esos campos son requeridos)
    noParte: boolean;
    noCertificado: boolean;
    idUltimoCCN: boolean;
    ultimoQN: boolean;
}

export interface ResultadoPaginadoCuestionarios {
    data: QuaCuestionario[];
    total: number;
    pagina: number;
    totalPaginas: number;
    itemsPorPagina: number;
}

// ===========================================================================================
// CONSTANTS
// ===========================================================================================

const RECORDS_PER_PAGE = 10;

// ===========================================================================================
// CRUD OPERATIONS
// ===========================================================================================

/**
 * Get paginated cuestionarios with filters
 */
export async function getCuestionarios(
    filtros: FiltrosCuestionario,
    pagina: number = 1
): Promise<{ success: boolean; data?: ResultadoPaginadoCuestionarios; message?: string }> {
    const pool = await getMainDbConnection();

    try {
        const offset = (pagina - 1) * RECORDS_PER_PAGE;
        const whereClause = construirFiltros(filtros);

        // Count query
        const countQuery = `SELECT COUNT(*) as total FROM [db_kyungshin].[dbo].[t_qua_cuestionario] ${whereClause}`;

        const countRequest = pool.request();
        agregarParametrosFiltros(countRequest, filtros);
        const countResult = await countRequest.query(countQuery);
        const total = countResult.recordset[0].total;

        // Data query - optimized to show only necessary columns for table
        const query = `
            SELECT id, Pregunta, Area, Linea, Operacion, Nivel
            FROM [db_kyungshin].[dbo].[t_qua_cuestionario]
            ${whereClause}
            ORDER BY id DESC
            OFFSET @offset ROWS 
            FETCH NEXT @pageSize ROWS ONLY
        `;

        const dataRequest = pool.request();
        agregarParametrosFiltros(dataRequest, filtros);
        dataRequest.input('offset', offset);
        dataRequest.input('pageSize', RECORDS_PER_PAGE);

        const dataResult = await dataRequest.query(query);

        const totalPaginas = Math.ceil(total / RECORDS_PER_PAGE);

        return {
            success: true,
            data: {
                data: dataResult.recordset,
                total,
                pagina,
                totalPaginas,
                itemsPorPagina: RECORDS_PER_PAGE
            }
        };

    } catch (error: any) {
        console.error('Error in getCuestionarios:', error);
        return {
            success: false,
            message: `Error al obtener cuestionarios: ${error.message}`
        };
    } finally {
        await pool.close();
    }
}

/**
 * Get single cuestionario by ID with all fields
 */
export async function getCuestionarioById(id: number) {
    const pool = await getMainDbConnection();

    try {
        const result = await pool.request()
            .input('id', id)
            .query(`
                SELECT [id], [idPregunta], [Elemento], [Pregunta], [planes], [Area], [Linea], [Operacion], [Nivel],
                       [operador], [auditor], [nivel2], [nivel3], [nivel4], [identificacion], [queja],
                       [noParte], [noCertificado], [idUltimoCCN], [ultimoQN]
                FROM [db_kyungshin].[dbo].[t_qua_cuestionario]
                WHERE id = @id
            `);

        if (result.recordset.length === 0) {
            return {
                success: false,
                message: 'Cuestionario no encontrado'
            };
        }

        return {
            success: true,
            data: result.recordset[0]
        };

    } catch (error: any) {
        console.error('Error in getCuestionarioById:', error);
        return {
            success: false,
            message: `Error al obtener cuestionario: ${error.message}`
        };
    } finally {
        await pool.close();
    }
}

/**
 * Create new cuestionario with consecutive ID
 */
export async function createCuestionario(data: CuestionarioFormData) {
    const pool = await getMainDbConnection();

    try {
        // Generate consecutive ID for the specific area/linea/operacion combination
        const nextIdPregunta = await getNextConsecutiveId(data.area, data.linea, data.operacion);

        // Generate level string from checkboxes
        const levelString = generateLevelString(data);

        const query = `
            INSERT INTO [db_kyungshin].[dbo].[t_qua_cuestionario]
            (idPregunta, Elemento, Pregunta, planes, Area, Linea, Operacion, Nivel, 
             operador, auditor, nivel2, nivel3, nivel4, identificacion, queja,
             noParte, noCertificado, idUltimoCCN, ultimoQN)
            OUTPUT INSERTED.id
            VALUES 
            (@IdPregunta, @Elemento, @Pregunta, @Planes, @Area, @Linea, @Operacion, @Nivel,
             @Operador, @Auditor, @Nivel2, @Nivel3, @Nivel4, @Identificacion, @Queja,
             @NoParte, @NoCertificado, @IdUltimoCCN, @UltimoQN)
        `;

        const result = await pool.request()
            .input('IdPregunta', nextIdPregunta)
            .input('Elemento', data.elemento.trim())
            .input('Pregunta', data.pregunta.trim())
            .input('Planes', data.planes?.trim() || null)
            .input('Area', data.area)
            .input('Linea', data.linea)
            .input('Operacion', data.operacion)
            .input('Nivel', levelString)
            .input('Operador', data.operador)
            .input('Auditor', data.auditor)
            .input('Nivel2', data.nivel2)
            .input('Nivel3', data.nivel3)
            .input('Nivel4', data.nivel4)
            .input('Identificacion', data.identificacion)
            .input('Queja', data.queja)
            .input('NoParte', data.noParte)
            .input('NoCertificado', data.noCertificado)
            .input('IdUltimoCCN', data.idUltimoCCN)
            .input('UltimoQN', data.ultimoQN)
            .query(query);

        const newId = result.recordset[0].id;

        return {
            success: true,
            message: 'Cuestionario creado correctamente',
            id: newId
        };

    } catch (error: any) {
        console.error('Error in createCuestionario:', error);
        return {
            success: false,
            message: `Error al crear cuestionario: ${error.message}`
        };
    } finally {
        await pool.close();
    }
}

/**
 * Update existing cuestionario
 */
export async function updateCuestionario(id: number, idPregunta: string, data: CuestionarioFormData) {
    const pool = await getMainDbConnection();

    try {
        // Generate level string from checkboxes
        const levelString = generateLevelString(data);

        const query = `
            UPDATE [db_kyungshin].[dbo].[t_qua_cuestionario]
            SET idPregunta = @IdPregunta, Elemento = @Elemento, Pregunta = @Pregunta, 
                planes = @Planes, Area = @Area, Linea = @Linea, Operacion = @Operacion, 
                Nivel = @Nivel, operador = @Operador, auditor = @Auditor, nivel2 = @Nivel2, 
                nivel3 = @Nivel3, nivel4 = @Nivel4, identificacion = @Identificacion, queja = @Queja,
                noParte = @NoParte, noCertificado = @NoCertificado, 
                idUltimoCCN = @IdUltimoCCN, ultimoQN = @UltimoQN
            WHERE id = @Id
        `;

        const result = await pool.request()
            .input('Id', id)
            .input('IdPregunta', idPregunta)
            .input('Elemento', data.elemento.trim())
            .input('Pregunta', data.pregunta.trim())
            .input('Planes', data.planes?.trim() || null)
            .input('Area', data.area)
            .input('Linea', data.linea)
            .input('Operacion', data.operacion)
            .input('Nivel', levelString)
            .input('Operador', data.operador)
            .input('Auditor', data.auditor)
            .input('Nivel2', data.nivel2)
            .input('Nivel3', data.nivel3)
            .input('Nivel4', data.nivel4)
            .input('Identificacion', data.identificacion)
            .input('Queja', data.queja)
            .input('NoParte', data.noParte)
            .input('NoCertificado', data.noCertificado)
            .input('IdUltimoCCN', data.idUltimoCCN)
            .input('UltimoQN', data.ultimoQN)
            .query(query);

        if (result.rowsAffected[0] > 0) {
            return {
                success: true,
                message: 'Cuestionario actualizado correctamente'
            };
        } else {
            return {
                success: false,
                message: 'No se pudo actualizar el cuestionario'
            };
        }

    } catch (error: any) {
        console.error('Error in updateCuestionario:', error);
        return {
            success: false,
            message: `Error al actualizar cuestionario: ${error.message}`
        };
    } finally {
        await pool.close();
    }
}

/**
 * Delete cuestionario
 */
export async function deleteCuestionario(id: number) {
    const pool = await getMainDbConnection();

    try {
        const result = await pool.request()
            .input('id', id)
            .query('DELETE FROM [db_kyungshin].[dbo].[t_qua_cuestionario] WHERE id = @id');

        if (result.rowsAffected[0] > 0) {
            return {
                success: true,
                message: 'Cuestionario eliminado correctamente'
            };
        } else {
            return {
                success: false,
                message: 'No se pudo eliminar el cuestionario'
            };
        }

    } catch (error: any) {
        console.error('Error in deleteCuestionario:', error);
        return {
            success: false,
            message: `Error al eliminar cuestionario: ${error.message}`
        };
    } finally {
        await pool.close();
    }
}

// ===========================================================================================
// DROPDOWN DATA
// ===========================================================================================

/**
 * Get distinct areas from t_operaciones
 */
export async function getAreas() {
    const pool = await getMainDbConnection();

    try {
        const result = await pool.request()
            .query(`
                SELECT DISTINCT Area 
                FROM [db_kyungshin].[dbo].[t_operaciones] 
                WHERE Area IS NOT NULL AND Area <> '' 
                ORDER BY Area
            `);

        return {
            success: true,
            data: result.recordset.map(r => r.Area)
        };

    } catch (error: any) {
        console.error('Error in getAreas:', error);
        return {
            success: false,
            message: `Error al obtener áreas: ${error.message}`
        };
    } finally {
        await pool.close();
    }
}

/**
 * Get distinct lineas from t_operaciones
 */
export async function getLineas() {
    const pool = await getMainDbConnection();

    try {
        const result = await pool.request()
            .query(`
                SELECT DISTINCT Linea 
                FROM [db_kyungshin].[dbo].[t_operaciones] 
                WHERE Linea IS NOT NULL AND Linea <> '' 
                ORDER BY Linea
            `);

        return {
            success: true,
            data: result.recordset.map(r => r.Linea)
        };

    } catch (error: any) {
        console.error('Error in getLineas:', error);
        return {
            success: false,
            message: `Error al obtener líneas: ${error.message}`
        };
    } finally {
        await pool.close();
    }
}

/**
 * Get distinct operaciones from t_operaciones
 */
export async function getOperaciones() {
    const pool = await getMainDbConnection();

    try {
        const result = await pool.request()
            .query(`
                SELECT DISTINCT Nombre 
                FROM [db_kyungshin].[dbo].[t_operaciones] 
                WHERE Nombre IS NOT NULL AND Nombre <> '' 
                ORDER BY Nombre
            `);

        return {
            success: true,
            data: result.recordset.map(r => r.Nombre)
        };

    } catch (error: any) {
        console.error('Error in getOperaciones:', error);
        return {
            success: false,
            message: `Error al obtener operaciones: ${error.message}`
        };
    } finally {
        await pool.close();
    }
}

// ===========================================================================================
// HELPER FUNCTIONS
// ===========================================================================================

/**
 * Get next consecutive ID for specific area/linea/operacion combination
 */
export async function getNextConsecutiveId(area: string, linea: string, operacion: string): Promise<string> {
    const pool = await getMainDbConnection();

    try {
        const result = await pool.request()
            .input('Area', area)
            .input('Linea', linea)
            .input('Operacion', operacion)
            .query(`
                SELECT MAX(CAST(idPregunta AS INT)) as maxId
                FROM [db_kyungshin].[dbo].[t_qua_cuestionario]
                WHERE Area = @Area AND Linea = @Linea AND Operacion = @Operacion
            `);

        const maxId = result.recordset[0].maxId;

        if (maxId === null || maxId === undefined) {
            return '1';
        } else {
            return (maxId + 1).toString();
        }

    } catch (error: any) {
        console.error('Error in getNextConsecutiveId:', error);
        return '1';
    } finally {
        await pool.close();
    }
}

/**
 * Build WHERE clause based on filters
 */
function construirFiltros(filtros: FiltrosCuestionario): string {
    const condiciones: string[] = [];

    // General search across multiple fields
    if (filtros.busqueda) {
        condiciones.push("(Pregunta LIKE @Busqueda OR Area LIKE @Busqueda OR Linea LIKE @Busqueda OR Operacion LIKE @Busqueda OR Elemento LIKE @Busqueda)");
    }

    if (filtros.nivel) {
        condiciones.push("Nivel LIKE '%' + @Nivel + '%'");
    }

    if (filtros.area) {
        condiciones.push("Area = @Area");
    }

    if (filtros.linea) {
        condiciones.push("Linea = @Linea");
    }

    if (filtros.operacion) {
        condiciones.push("Operacion = @Operacion");
    }

    return condiciones.length > 0 ? `WHERE ${condiciones.join(' AND ')}` : '';
}

/**
 * Add filter parameters to SQL request
 */
function agregarParametrosFiltros(request: any, filtros: FiltrosCuestionario) {
    if (filtros.busqueda) {
        request.input('Busqueda', `%${filtros.busqueda}%`);
    }

    if (filtros.nivel) {
        request.input('Nivel', filtros.nivel);
    }

    if (filtros.area) {
        request.input('Area', filtros.area);
    }

    if (filtros.linea) {
        request.input('Linea', filtros.linea);
    }

    if (filtros.operacion) {
        request.input('Operacion', filtros.operacion);
    }
}

/**
 * Generate level string from checkboxes (CSV format: "1,2,3,4")
 */
function generateLevelString(data: CuestionarioFormData): string {
    const levels: number[] = [];

    if (data.nivel1) levels.push(1);
    if (data.nivel2Audit) levels.push(2);
    if (data.nivel3Audit) levels.push(3);
    if (data.nivel4Audit) levels.push(4);

    levels.sort((a, b) => a - b);

    return levels.join(',');
}

/**
 * Parse level string to checkbox states
 */
function parseLevelString(nivelString: string): {
    nivel1: boolean;
    nivel2Audit: boolean;
    nivel3Audit: boolean;
    nivel4Audit: boolean;
} {
    if (!nivelString) {
        return {
            nivel1: false,
            nivel2Audit: false,
            nivel3Audit: false,
            nivel4Audit: false
        };
    }

    const levels = nivelString.split(',').map(n => parseInt(n.trim()));

    return {
        nivel1: levels.includes(1),
        nivel2Audit: levels.includes(2),
        nivel3Audit: levels.includes(3),
        nivel4Audit: levels.includes(4)
    };
}
