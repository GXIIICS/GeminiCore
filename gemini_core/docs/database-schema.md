# Database Schema Documentation

## Database: db_kyungshin

### Tablas Principales

#### 1. Auditorías

##### `t_auditoriaResultados`
Resultados individuales de auditorías LPA
- **Campos clave**: ID, numPregunta, PreguntaID, Status, Usuario, Turno, Semana, Operacion, Area
- **Uso**: Almacena cada respuesta de auditoría con su estado y metadatos

##### `t_auditoriasCompletas`
Registro de auditorías completadas
- **Campos clave**: id, usuario, insertDate, status
- **Uso**: Control de auditorías finalizadas

##### `t_auditoriasLPA`
Auditorías LPA asignadas
- **Campos clave**: id, idResponsable, idOperacion, area, nivel, semana, fechaInicio, fechaVence, status
- **Uso**: Gestión de auditorías LPA programadas y su seguimiento

#### 2. Empleados y Certificados

##### `t_EmpleadosLPA`
Empleados responsables de auditorías LPA
- **Campos clave**: Id, Responsable, Departamento, Puesto, Turno, Supervisor, Nivel, Area, Status
- **Uso**: Catálogo de empleados autorizados para realizar auditorías

##### `t_certificados_detail`
Certificados de empleados
- **Campos clave**: id, idEmp, nombreCertificado, Rango, fecha, fechaVence
- **Uso**: Control de certificaciones y vigencias

##### `t_usuarios_web`
Usuarios del sistema web
- **Campos clave**: id, username, pass, isAdmin, idEmpleado, depto, email, PermissionsMask
- **Uso**: Autenticación y permisos de usuarios

#### 3. Findings (Hallazgos)

##### `t_findings`
Hallazgos de auditorías
- **Campos clave**: id, area, depto, finding_description, responsable, startDate, dueDate, status, closed, vencido
- **Uso**: Gestión de hallazgos y acciones correctivas

##### `t_findings_detail`
Evidencias de findings
- **Campos clave**: id, idFinding, fileName, filePath, imagen
- **Uso**: Almacenamiento de evidencias fotográficas

#### 4. Operaciones

##### `t_operaciones`
Catálogo de operaciones
- **Campos clave**: Id, Nombre, Area, Linea, Turno, Audit
- **Uso**: Definición de operaciones auditables

#### 5. Producción - Autónomos

##### `t_prod_Autonomos`
Auditorías autónomas de producción
- **Campos clave**: id, Area, linea, familia, Mesas_a_Evaluar, Supervisor, Coordinador
- **Uso**: Control de auditorías autónomas en producción

##### `t_prod_autonomosResultados`
Resultados de auditorías autónomas
- **Campos clave**: id, idAutonomo, idPunto, Turno, Mesa, resultado, dia
- **Uso**: Registro de resultados por punto de verificación

##### `t_prod_autonomosIncidencias`
Incidencias detectadas
- **Campos clave**: id, idResultado, causa, contramedida, responsable, dueDate, status
- **Uso**: Seguimiento de incidencias y contramedidas

##### `t_prod_cat_puntosAutonomos`
Catálogo de puntos de verificación
- **Campos clave**: id, idAutonomo, PuntoRevision, Metodo, EspecificacionDescripion
- **Uso**: Definición de puntos a verificar en auditorías autónomas

#### 6. Cuestionarios

##### `t_qua_cuestionario`
Preguntas de cuestionarios de calidad
- **Campos clave**: id, idPregunta, Elemento, Pregunta, Area, Linea, Operacion, Nivel
- **Uso**: Catálogo de preguntas para auditorías

## Relaciones Principales

```
t_auditoriasLPA
  ├─ idResponsable → t_EmpleadosLPA.Id
  └─ idOperacion → t_operaciones.Id

t_auditoriaResultados
  └─ PreguntaID → t_qua_cuestionario.id

t_findings
  └─ idResultado → t_auditoriaResultados.ID

t_findings_detail
  └─ idFinding → t_findings.id

t_certificados_detail
  └─ idEmp → t_EmpleadosLPA.Id

t_usuarios_web
  └─ idEmpleado → t_EmpleadosLPA.Id

t_prod_autonomosResultados
  ├─ idAutonomo → t_prod_Autonomos.id
  └─ idPunto → t_prod_cat_puntosAutonomos.id

t_prod_autonomosIncidencias
  └─ idResultado → t_prod_autonomosResultados.id
```

## Consultas Comunes

### Auditorías Pendientes
```sql
SELECT * FROM t_auditoriasLPA 
WHERE status = 'Pendiente' 
AND fechaVence >= GETDATE()
```

### Findings Vencidos
```sql
SELECT * FROM t_findings 
WHERE vencido = 1 AND closed = 0
```

### Empleados Activos por Departamento
```sql
SELECT * FROM t_EmpleadosLPA 
WHERE Status = 'Activo' 
AND Departamento = 'Production'
```

### Autónomos de la Última Semana
```sql
SELECT * FROM t_prod_Autonomos 
WHERE insertDate >= DATEADD(day, -7, GETDATE())
```
