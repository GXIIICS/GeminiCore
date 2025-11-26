// Authentication types

export interface LoginResult {
    success: boolean;
    message: string;
    redirectUrl?: string;
    userData?: UserData;
}

export interface UserData {
    username: string;
    isAdmin?: boolean;
    permissionsMask?: string;
    employeeId?: number;
    fullName?: string;
    department?: string;
    position?: string;
}

export interface EmpleadoInfo {
    existe: boolean;
    clave?: number;
    nombreCompleto?: string;
    departamento?: string;
    puesto?: string;
}
