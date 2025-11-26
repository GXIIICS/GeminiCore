// Database: db_kyungshin

// ==================== AUDITORÍAS ====================

export interface AuditoriaResultado {
    ID: number;
    numPregunta: number;
    PreguntaID: number;
    Status: string;
    Usuario: string;
    InsertDateTime: Date;
    Turno: string;
    Semana: number;
    Operacion: string;
    Area: string;
    Auditado: string;
    operador: boolean;
    identificacion: boolean;
    queja: boolean;
    nivelAudRes: string;
    auditor: boolean;
    nivel2: boolean;
    nivel3: boolean;
    nivel4: boolean;
    imagenCancelado: string | null;
    noParte: boolean;
    noCertificado: boolean;
    idUltimoCCN: number | null;
    ultimoQN: string | null;
}

export interface AuditoriaCompleta {
    id: number;
    usuario: string;
    insertDate: Date;
    status: string;
}

export interface AuditoriaLPA {
    id: number;
    idResponsable: number;
    idOperacion: number;
    area: string;
    nivel: string;
    semana: number;
    fechaInicio: Date;
    fechaVence: Date;
    status: string;
    fechaEntrega: Date | null;
    comentario: string | null;
    cancelada: boolean;
}

// ==================== EMPLEADOS Y CERTIFICADOS ====================

export interface EmpleadoLPA {
    Id: number;
    Responsable: string;
    Departamento: string;
    Puesto: string;
    Turno: string;
    Supervisor: string;
    Nivel: string;
    Area: string;
    Status: string;
    pass: string;
    idUsuarioWeb: number | null;
}

export interface CertificadoDetail {
    id: number;
    idEmp: number;
    nombreCertificado: string;
    Rango: string;
    fecha: Date;
    fechaVence: Date;
    insert_date: Date;
}

export interface UsuarioWeb {
    id: number;
    username: string;
    pass: string;
    isAdmin: boolean;
    idEmpleado: number | null;
    depto: string;
    firstLogin: boolean;
    email: string;
    lastSession: Date | null;
    PermissionsMask: number;
}

// ==================== FINDINGS ====================

export interface Finding {
    id: number;
    area: string;
    depto: string;
    finding_description: string;
    responsable: string;
    startDate: Date;
    dueDate: Date;
    endDate: Date | null;
    reject: boolean;
    remarks: string | null;
    insertUser: string;
    insertDate: Date;
    EndUser: string | null;
    seen: boolean;
    closed: boolean;
    closeUser: string | null;
    sended: boolean;
    warning: boolean;
    vencido: boolean;
    tipo: string;
    puesto: string;
    semana: number;
    negocio: string;
    supervisor: string;
    line: string;
    operation: string;
    element: string;
    original: boolean;
    idResultado: number | null;
    firmaResponsable: string | null;
    email: string;
}

export interface FindingDetail {
    id: number;
    idFinding: number;
    fileName: string;
    filePath: string;
    type: string;
    extension: string;
    imagen: Buffer | null;
    rejected: boolean;
    Comentarios: string | null;
}

// ==================== OPERACIONES ====================

export interface Operacion {
    Id: number;
    Nombre: string;
    Area: string;
    Linea: string;
    Turno: string;
    Audit: boolean;
}

// ==================== PRODUCCIÓN - AUTÓNOMOS ====================

export interface ProdAutonomo {
    id: number;
    Area: string;
    linea: string;
    familia: string;
    Mesas_a_Evaluar: number;
    insertDate: Date;
    Elaboro: string;
    FolioCambio: string;
    NoControl: string;
    Supervisor: string;
    Coordinador: string;
    JefeProduccion: string;
    Operacion: string;
}

export interface ProdAutonomoAreaEvaluar {
    id: number;
    idAutonomo: number;
    AreaEvaluacion: string;
    Cantidad: number;
}

export interface ProdAutonomoCompletado {
    id: number;
    idAutonomo: number;
    usuario: string;
    insertDate: Date;
    Turno: string;
}

export interface ProdAutonomoIncidencia {
    id: number;
    idResultado: number;
    causa: string;
    contramedida: string;
    responsable: string;
    insertUser: string;
    insertDate: Date;
    dueDate: Date;
    closeDate: Date | null;
    closeUser: string | null;
    status: string;
}

export interface ProdAutonomoResultado {
    id: number;
    idAutonomo: number;
    idPunto: number;
    Turno: string;
    Mesa: string;
    resultado: string;
    dia: Date;
}

export interface ProdAutonomoDetalle {
    id: number;
    idIncidencia: number;
    Imagen: Buffer | null;
    Tipo: string;
    insertDate: Date;
}

export interface ProdCatPuntoAutonomo {
    id: number;
    idAutonomo: number;
    PuntoRevision: string;
    Metodo: string;
    EspecificacionDescripion: string;
    EspecificacionResposable: string;
    status: string;
}

// ==================== CUESTIONARIOS ====================

export interface QuaCuestionario {
    id: number;
    idPregunta: number;
    Elemento: string;
    Pregunta: string;
    planes: string;
    Area: string;
    Linea: string;
    Operacion: string;
    Nivel: string;
    operador: boolean;
    auditor: boolean;
    nivel2: boolean;
    nivel3: boolean;
    nivel4: boolean;
    identificacion: boolean;
    queja: boolean;
    noParte: boolean;
    noCertificado: boolean;
    idUltimoCCN: number | null;
    ultimoQN: string | null;
}
