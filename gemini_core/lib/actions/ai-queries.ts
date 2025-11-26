'use server';

import {
    getAuditoriasRecientes,
    getAuditoriasLPAPorSemana,
    getFindingsAbiertos,
    getFindingsVencidos,
    getFindingsPorArea,
    getEmpleadosLPA,
    getEmpleadosPorDepartamento,
    getAutonomosRecientes,
    getAutonomosPorArea,
    getEstadisticasGenerales,
} from './database';

export interface QueryIntent {
    type: 'auditorias' | 'findings' | 'empleados' | 'autonomos' | 'estadisticas' | 'general';
    action?: string;
    parameters?: Record<string, any>;
}

export async function detectQueryIntent(message: string): Promise<QueryIntent | null> {
    const lowerMessage = message.toLowerCase();

    // Empleados (check first to avoid "LPA" conflict with auditorías)
    if (lowerMessage.includes('empleado') || lowerMessage.includes('personal') || lowerMessage.includes('responsable')) {
        const deptos = ['production', 'quality', 'maintenance', 'materials', 'engineering'];
        for (const depto of deptos) {
            if (lowerMessage.includes(depto)) {
                return { type: 'empleados', action: 'porDepartamento', parameters: { departamento: depto } };
            }
        }
        return { type: 'empleados', action: 'todos' };
    }

    // Findings (incluye incidencias)
    if (lowerMessage.includes('finding') || lowerMessage.includes('hallazgo') || lowerMessage.includes('incidencia')) {
        if (lowerMessage.includes('vencido') || lowerMessage.includes('atrasado')) {
            return { type: 'findings', action: 'vencidos' };
        }
        if (lowerMessage.includes('abierto') || lowerMessage.includes('pendiente')) {
            return { type: 'findings', action: 'abiertos' };
        }
        if (lowerMessage.includes('reciente') || lowerMessage.includes('última') || lowerMessage.includes('ultimo')) {
            return { type: 'findings', action: 'abiertos' }; // Mostrar findings recientes
        }
        // Detectar área
        const areas = ['production', 'quality', 'maintenance', 'materials', 'sjb', 'bms'];
        for (const area of areas) {
            if (lowerMessage.includes(area)) {
                return { type: 'findings', action: 'porArea', parameters: { area } };
            }
        }
        return { type: 'findings', action: 'abiertos' };
    }

    // Auditorías (check after empleados to avoid "LPA" conflict)
    if (lowerMessage.includes('auditor') || (lowerMessage.includes('lpa') && !lowerMessage.includes('empleado') && !lowerMessage.includes('personal'))) {
        if (lowerMessage.includes('reciente') || lowerMessage.includes('última')) {
            return { type: 'auditorias', action: 'recientes' };
        }
        if (lowerMessage.includes('semana')) {
            const weekMatch = message.match(/semana\s+(\d+)/i);
            const week = weekMatch ? parseInt(weekMatch[1]) : null;
            return { type: 'auditorias', action: 'porSemana', parameters: { semana: week } };
        }
        if (lowerMessage.includes('pendiente')) {
            return { type: 'auditorias', action: 'pendientes' };
        }
        return { type: 'auditorias', action: 'recientes' };
    }

    // Autónomos
    if (lowerMessage.includes('autónomo') || lowerMessage.includes('autonomo')) {
        const areas = ['production', 'quality', 'sjb', 'bms'];
        for (const area of areas) {
            if (lowerMessage.includes(area)) {
                return { type: 'autonomos', action: 'porArea', parameters: { area } };
            }
        }
        return { type: 'autonomos', action: 'recientes' };
    }

    // Estadísticas
    if (lowerMessage.includes('estadística') || lowerMessage.includes('estadistica') ||
        lowerMessage.includes('resumen') || lowerMessage.includes('dashboard') ||
        lowerMessage.includes('cuántos') || lowerMessage.includes('cuantos')) {
        return { type: 'estadisticas', action: 'generales' };
    }

    return null;
}

export async function executeQuery(intent: QueryIntent) {
    try {
        switch (intent.type) {
            case 'auditorias':
                if (intent.action === 'recientes') {
                    return await getAuditoriasRecientes(10);
                }
                if (intent.action === 'porSemana' && intent.parameters?.semana) {
                    return await getAuditoriasLPAPorSemana(intent.parameters.semana);
                }
                break;

            case 'findings':
                if (intent.action === 'abiertos') {
                    return await getFindingsAbiertos();
                }
                if (intent.action === 'vencidos') {
                    return await getFindingsVencidos();
                }
                if (intent.action === 'porArea' && intent.parameters?.area) {
                    return await getFindingsPorArea(intent.parameters.area);
                }
                break;

            case 'empleados':
                if (intent.action === 'todos') {
                    return await getEmpleadosLPA();
                }
                if (intent.action === 'porDepartamento' && intent.parameters?.departamento) {
                    return await getEmpleadosPorDepartamento(intent.parameters.departamento);
                }
                break;

            case 'autonomos':
                if (intent.action === 'recientes') {
                    return await getAutonomosRecientes(10);
                }
                if (intent.action === 'porArea' && intent.parameters?.area) {
                    return await getAutonomosPorArea(intent.parameters.area);
                }
                break;

            case 'estadisticas':
                if (intent.action === 'generales') {
                    return await getEstadisticasGenerales();
                }
                break;
        }

        return { success: false, error: 'Consulta no soportada' };
    } catch (error) {
        console.error('Error executing query:', error);
        return { success: false, error: 'Error al ejecutar la consulta' };
    }
}

export async function formatDataForContext(intent: QueryIntent, data: any): Promise<string> {
    if (!data || !data.success) {
        return 'No se pudieron obtener los datos solicitados.';
    }

    let context = '';

    switch (intent.type) {
        case 'auditorias':
            context = `📋 DATOS DE AUDITORÍAS:\n`;
            if (Array.isArray(data.data)) {
                context += `Total de registros: ${data.data.length}\n\n`;
                data.data.slice(0, 10).forEach((item: any, index: number) => {
                    context += `${index + 1}. Auditoría #${item.id || item.ID}\n`;
                    context += `   - Área: ${item.area || item.Area}\n`;
                    context += `   - Status: ${item.status || item.Status}\n`;
                    context += `   - Fecha: ${item.fechaInicio || item.InsertDateTime}\n\n`;
                });
            }
            break;

        case 'findings':
            context = `🔍 DATOS DE FINDINGS/INCIDENCIAS:\n`;
            if (Array.isArray(data.data)) {
                context += `Total de findings: ${data.data.length}\n\n`;
                data.data.slice(0, 10).forEach((item: any, index: number) => {
                    context += `${index + 1}. Finding #${item.id}\n`;
                    context += `   - Descripción: ${item.finding_description}\n`;
                    context += `   - Área: ${item.area}\n`;
                    context += `   - Responsable: ${item.responsable}\n`;
                    context += `   - Fecha inicio: ${item.startDate}\n`;
                    context += `   - Fecha límite: ${item.dueDate}\n`;
                    context += `   - Vencido: ${item.vencido ? 'Sí ⚠️' : 'No'}\n`;
                    context += `   - Cerrado: ${item.closed ? 'Sí' : 'No'}\n\n`;
                });
            }
            break;

        case 'empleados':
            context = `👥 DATOS DE EMPLEADOS LPA (Layered Process Audit):\n`;
            if (Array.isArray(data.data)) {
                context += `Total de empleados autorizados para LPA: ${data.data.length}\n\n`;
                context += `NOTA: Estos son empleados autorizados para realizar auditorías LPA (Layered Process Audit).\n\n`;
                data.data.slice(0, 15).forEach((item: any, index: number) => {
                    context += `${index + 1}. ${item.Responsable}\n`;
                    context += `   - Departamento: ${item.Departamento}\n`;
                    context += `   - Puesto: ${item.Puesto}\n`;
                    context += `   - Área: ${item.Area}\n`;
                    context += `   - Nivel LPA: ${item.Nivel}\n`;
                    context += `   - Turno: ${item.Turno}\n`;
                    context += `   - Supervisor: ${item.Supervisor}\n\n`;
                });
            }
            break;

        case 'autonomos':
            context = `🏭 DATOS DE AUTÓNOMOS:\n`;
            if (Array.isArray(data.data)) {
                context += `Total de autónomos: ${data.data.length}\n\n`;
                data.data.slice(0, 10).forEach((item: any, index: number) => {
                    context += `${index + 1}. Autónomo #${item.id}\n`;
                    context += `   - Área: ${item.Area}\n`;
                    context += `   - Línea: ${item.linea}\n`;
                    context += `   - Familia: ${item.familia}\n`;
                    context += `   - Supervisor: ${item.Supervisor}\n`;
                    context += `   - Fecha: ${item.insertDate}\n\n`;
                });
            }
            break;

        case 'estadisticas':
            context = `📊 ESTADÍSTICAS GENERALES:\n\n`;
            if (data.data) {
                context += `- Findings abiertos: ${data.data.findingsAbiertos}\n`;
                context += `- Findings vencidos: ${data.data.findingsVencidos} ⚠️\n`;
                context += `- Auditorías LPA pendientes: ${data.data.auditoriasLPAPendientes}\n`;
                context += `- Empleados activos: ${data.data.empleadosActivos}\n`;
                context += `- Autónomos última semana: ${data.data.autonomosUltimaSemana}\n\n`;
            }
            break;
    }

    return context;
}
