import sql from 'mssql';

// Database configuration type
type DbConfig = sql.config;

// Main database connection (ConnStr)
export async function getMainDbConnection() {
    try {
        const config: DbConfig = {
            user: process.env.DB_MAIN_USER || '',
            password: process.env.DB_MAIN_PASSWORD || '',
            server: process.env.DB_MAIN_HOST || '',
            database: process.env.DB_MAIN_DATABASE || '',
            options: {
                encrypt: true,
                trustServerCertificate: true,
            },
            pool: {
                max: 10,
                min: 0,
                idleTimeoutMillis: 30000,
            },
        };

        console.log('Attempting to connect to main database:', {
            server: config.server,
            database: config.database,
            user: config.user,
        });

        const pool = await sql.connect(config);
        console.log('Successfully connected to main database');
        return pool;
    } catch (error) {
        console.error('Error connecting to main database:', error);
        throw error;
    }
}

// Nomina database connection (ConnStrNom)
export async function getNominaDbConnection() {
    try {
        const config: DbConfig = {
            user: process.env.DB_NOM_USER || '',
            password: process.env.DB_NOM_PASSWORD || '',
            server: process.env.DB_NOM_HOST || '',
            database: process.env.DB_NOM_DATABASE || '',
            options: {
                encrypt: true,
                trustServerCertificate: true,
            },
            pool: {
                max: 10,
                min: 0,
                idleTimeoutMillis: 30000,
            },
        };

        console.log('Attempting to connect to nomina database:', {
            server: config.server,
            database: config.database,
            user: config.user,
        });

        const pool = await sql.connect(config);
        console.log('Successfully connected to nomina database');
        return pool;
    } catch (error) {
        console.error('Error connecting to nomina database:', error);
        throw error;
    }
}

// WMS database connection (ConnStrWMS)
export async function getWmsDbConnection() {
    try {
        const config: DbConfig = {
            user: process.env.DB_WMS_USER || '',
            password: process.env.DB_WMS_PASSWORD || '',
            server: process.env.DB_WMS_HOST || '',
            database: process.env.DB_WMS_DATABASE || '',
            options: {
                encrypt: true,
                trustServerCertificate: true,
            },
            pool: {
                max: 10,
                min: 0,
                idleTimeoutMillis: 30000,
            },
            connectionTimeout: 30000,
        };

        console.log('Attempting to connect to WMS database:', {
            server: config.server,
            database: config.database,
            user: config.user,
        });

        const pool = await sql.connect(config);
        console.log('Successfully connected to WMS database');
        return pool;
    } catch (error) {
        console.error('Error connecting to WMS database:', error);
        throw error;
    }
}

// Close connection
export async function closeConnection(connection: sql.ConnectionPool) {
    try {
        await connection.close();
        console.log('Connection closed successfully');
    } catch (error) {
        console.error('Error closing connection:', error);
    }
}
