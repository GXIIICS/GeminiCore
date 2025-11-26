'use server';

import { getMainDbConnection, getNominaDbConnection, closeConnection } from '../db';
import type { LoginResult, EmpleadoInfo } from '@/types/auth';

/**
 * Main login function - replicates VB.NET logic with Autonomos fallback
 * Flow:
 * 1. Check t_usuarios_web
 * 2. If fails, check if user == password (Fallback)
 *    a. Check Nomina (nwEEmpleados)
 *    b. If exists, check t_EmpleadosLPA -> Redirect to LPA
 *    c. If not LPA, check if Puesto == 'OPERADOR' -> Redirect to Autonomos
 */
export async function loginUser(username: string, password: string): Promise<LoginResult> {
    try {
        // STEP 1: Validate in t_usuarios_web
        const webUserResult = await validateWebUser(username, password);
        if (webUserResult.success) {
            return webUserResult;
        }

        // STEP 2: If username == password, validate employee
        if (username === password) {
            console.log(`Username and password match: ${username}`);

            // Get employee info including position
            const empleadoInfo = await validateEmpleadoNominaConPuesto(username);

            if (empleadoInfo.existe) {
                // Check if employee exists in t_EmpleadosLPA
                const lpaResult = await validateEmpleadoLPA(username, password);
                if (lpaResult.success) {
                    return lpaResult;
                }

                // Check if employee is OPERADOR for autonomous access
                if (
                    empleadoInfo.puesto &&
                    empleadoInfo.puesto.trim().toUpperCase() === 'OPERADOR'
                ) {
                    console.log(`Employee ${username} validated as OPERADOR - Redirecting to autonomos`);
                    return {
                        success: true,
                        message: 'Login successful (OPERADOR)',
                        redirectUrl: '/autonomos',
                        userData: {
                            username: empleadoInfo.clave?.toString() || username,
                            fullName: empleadoInfo.nombreCompleto,
                            department: empleadoInfo.departamento,
                            position: empleadoInfo.puesto,
                        },
                    };
                } else {
                    console.log(
                        `Employee ${username} validated but position '${empleadoInfo.puesto}' not authorized for autonomos`
                    );
                    return {
                        success: false,
                        message: `Employee validated but position '${empleadoInfo.puesto}' not authorized`,
                    };
                }
            } else {
                console.log(`Employee ${username} not found in employee database`);
                return {
                    success: false,
                    message: 'Invalid username or password',
                };
            }
        }

        // If we get here, authentication failed
        console.log(`Authentication failed for user: ${username}`);
        return {
            success: false,
            message: 'Invalid username or password',
        };
    } catch (error) {
        console.error('Error in loginUser:', error);
        return {
            success: false,
            message: 'An error occurred during login',
        };
    }
}

/**
 * Validate user in t_usuarios_web (plain text password)
 */
async function validateWebUser(username: string, password: string): Promise<LoginResult> {
    let connection;
    try {
        connection = await getMainDbConnection();

        const query = `
      SELECT TOP (1) [username], [pass], [isAdmin], [PermissionsMask] 
      FROM [db_kyungshin].[dbo].[t_usuarios_web] 
      WHERE [username] = @username
    `;

        const result = await connection
            .request()
            .input('username', username)
            .query(query);

        if (result.recordset.length > 0) {
            const user = result.recordset[0];
            const storedPassword = user.pass;

            // Plain text password comparison
            if (password === storedPassword) {
                console.log(`User authenticated from t_usuarios_web: ${username}`);

                const isAdmin = user.isAdmin || false;
                const permissionsMask = user.PermissionsMask || '0';

                console.log(`User ${username} - isAdmin: ${isAdmin}, PermissionsMask: ${permissionsMask}`);

                return {
                    success: true,
                    message: 'Login successful (t_usuarios_web)',
                    redirectUrl: '/home',
                    userData: {
                        username,
                        isAdmin,
                        permissionsMask,
                    },
                };
            } else {
                console.log(`Incorrect password for user: ${username}`);
                return {
                    success: false,
                    message: 'Incorrect password',
                };
            }
        } else {
            console.log(`User not found in t_usuarios_web: ${username}`);
            return {
                success: false,
                message: 'User not found',
            };
        }
    } catch (error) {
        console.error('Error in validateWebUser:', error);
        return {
            success: false,
            message: 'Database connection error',
        };
    } finally {
        if (connection) {
            await closeConnection(connection);
        }
    }
}

/**
 * Validate employee in kyunNomidad and return full info including position
 */
async function validateEmpleadoNominaConPuesto(clave: string): Promise<EmpleadoInfo> {
    const info: EmpleadoInfo = { existe: false };
    let connection;

    try {
        // Validate numeric
        const claveNumerica = parseInt(clave, 10);
        if (isNaN(claveNumerica)) {
            console.log(`Non-numeric key: ${clave}`);
            return info;
        }

        connection = await getNominaDbConnection();

        const sql = `
      SELECT TOP 1 
        e.Clave, 
        (e.Nombres + ' ' + e.APaterno + ' ' + ISNULL(e.AMaterno, '')) as NombreCompleto,
        d.Descripcion as Departamento,
        c.Descripcion as Puesto
      FROM [kyunNomidad].[dbo].[nwEEmpleados] e
      INNER JOIN [kyunNomidad].[dbo].[nwCmDepartamentos] d ON d.idDepartamento = e.idDepartamento
      INNER JOIN [kyunNomidad].[dbo].[nwCmCategorias] c ON c.idCategoria = e.idCategoria
      WHERE e.Clave = @Clave
    `;

        const result = await connection
            .request()
            .input('Clave', claveNumerica)
            .query(sql);

        if (result.recordset.length > 0) {
            const emp = result.recordset[0];
            info.existe = true;
            info.clave = emp.Clave;
            info.nombreCompleto = emp.NombreCompleto;
            info.departamento = emp.Departamento;
            info.puesto = emp.Puesto;

            console.log(
                `Employee found in nomina - Clave: ${info.clave}, Name: ${info.nombreCompleto}, Department: ${info.departamento}, Position: ${info.puesto}`
            );
        } else {
            console.log(`Employee with key ${claveNumerica} not found in kyunNomidad`);
        }
    } catch (error) {
        console.error('Error in validateEmpleadoNominaConPuesto:', error);
    } finally {
        if (connection) {
            await closeConnection(connection);
        }
    }

    return info;
}

/**
 * Validate employee in t_EmpleadosLPA
 */
async function validateEmpleadoLPA(usuario: string, contraseña: string): Promise<LoginResult> {
    let connection;
    try {
        connection = await getMainDbConnection();

        const query = `
      SELECT id, [Responsable], pass 
      FROM [db_kyungshin].[dbo].[t_EmpleadosLPA] 
      WHERE status<>'baja' AND [pass] = @usuario
    `;

        const result = await connection
            .request()
            .input('usuario', usuario)
            .query(query);

        if (result.recordset.length > 0) {
            const empleado = result.recordset[0];
            console.log(`LPA Employee found - ID: ${empleado.id}, Responsible: ${empleado.Responsable}`);

            const idResponsable = empleado.id;

            // Check if user is scheduled for this week
            const isProgrammed = await usuarioProgramadoSemana(idResponsable, connection);

            if (isProgrammed) {
                console.log(`LPA Employee scheduled for this week - Redirecting to audits`);
                return {
                    success: true,
                    message: 'Login successful (t_EmpleadosLPA)',
                    redirectUrl: `/lpa-auditorias?idResponsable=${idResponsable}`,
                    userData: {
                        username: empleado.Responsable,
                        employeeId: idResponsable,
                    },
                };
            } else {
                console.log(`LPA Employee not scheduled for this week`);
                return {
                    success: false,
                    message: 'User not scheduled for this week',
                };
            }
        } else {
            console.log(`Employee ${usuario} not found in t_EmpleadosLPA`);
            return {
                success: false,
                message: 'Employee not found',
            };
        }
    } catch (error) {
        console.error('Error in validateEmpleadoLPA:', error);
        return {
            success: false,
            message: 'Database error',
        };
    } finally {
        if (connection) {
            await closeConnection(connection);
        }
    }
}

/**
 * Check if user is scheduled for current week
 */
async function usuarioProgramadoSemana(
    idUsuario: number,
    connection: any
): Promise<boolean> {
    try {
        // Get current week number
        const now = new Date();
        const startOfYear = new Date(now.getFullYear(), 0, 1);
        const days = Math.floor((now.getTime() - startOfYear.getTime()) / (24 * 60 * 60 * 1000));
        const semanaActual = Math.ceil((days + startOfYear.getDay() + 1) / 7);

        const query = `
      SELECT id 
      FROM [db_kyungshin].[dbo].[t_auditoriasLPA] 
      WHERE semana = @semana 
        AND YEAR(fechainicio) = YEAR(GETDATE()) 
        AND idResponsable = @id
    `;

        const result = await connection
            .request()
            .input('semana', semanaActual)
            .input('id', idUsuario)
            .query(query);

        return result.recordset.length > 0;
    } catch (error) {
        console.error('Error in usuarioProgramadoSemana:', error);
        return false;
    }
}
