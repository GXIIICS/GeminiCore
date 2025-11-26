# AI Assistant - Database Query Commands

## Comandos Disponibles

El AI Assistant puede responder preguntas sobre los datos de la base de datos usando comandos específicos.

### Auditorías

- **"auditorías recientes"** - Muestra las últimas 10 auditorías
- **"auditorías de la semana [número]"** - Auditorías LPA de una semana específica
- **"mis auditorías"** - Auditorías asignadas al usuario actual
- **"auditorías pendientes"** - Auditorías LPA pendientes

### Findings (Hallazgos)

- **"findings abiertos"** - Todos los findings sin cerrar
- **"findings vencidos"** - Findings que pasaron su fecha límite
- **"findings del área [nombre]"** - Findings de un área específica
- **"mis findings"** - Findings asignados al usuario

### Empleados

- **"empleados LPA"** - Lista de empleados autorizados para LPA
- **"empleados de [departamento]"** - Empleados por departamento
- **"certificados vencidos"** - Certificados próximos a vencer

### Producción - Autónomos

- **"autónomos recientes"** - Últimas auditorías autónomas
- **"autónomos del área [nombre]"** - Autónomos de un área
- **"incidencias abiertas"** - Incidencias sin cerrar

### Estadísticas

- **"estadísticas generales"** - Resumen de métricas clave
- **"resumen semanal"** - Estadísticas de la semana actual
- **"dashboard"** - Vista general del sistema

## Ejemplos de Preguntas

### Preguntas Generales
- "¿Cuántos findings tengo abiertos?"
- "¿Qué auditorías vencen esta semana?"
- "Muéstrame las incidencias del área de producción"
- "¿Cuántos empleados están certificados?"

### Preguntas Específicas
- "¿Cuál es el status de la auditoría 1234?"
- "¿Quién es responsable del finding 567?"
- "¿Cuántas auditorías completó Juan esta semana?"
- "¿Qué autónomos están pendientes en SJB?"

### Análisis
- "¿Cuál área tiene más findings vencidos?"
- "¿Cuántas auditorías se completaron el mes pasado?"
- "¿Qué departamento tiene mejor cumplimiento?"
- "Tendencia de findings en los últimos 3 meses"

## Formato de Respuesta

El AI Assistant formateará las respuestas de manera clara y estructurada:

```
📊 Findings Abiertos: 15

Por Área:
- Production: 8 findings
- Quality: 4 findings
- Maintenance: 3 findings

Vencidos: 3 findings ⚠️
Próximos a vencer: 5 findings 🔔
```

## Limitaciones

- Las consultas están limitadas a 100 registros por defecto
- Datos sensibles (contraseñas, información personal) no se muestran
- Solo se muestran datos a los que el usuario tiene acceso según sus permisos
