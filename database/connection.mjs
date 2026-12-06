import mysql from 'mysql2/promise';

let pool;
export function databaseConfigured() {
  return Boolean(
    process.env.DB_HOST && process.env.DB_USER && process.env.DB_NAME,
  );
}

export function getDatabase() {
  if (!databaseConfigured())
    throw Object.assign(
      new Error('Configure the SQL database and run npm run db:setup.'),
      { code: 'DATABASE_NOT_CONFIGURED' },
    );
  if (!pool) {
    pool = mysql.createPool({
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT || 3306),
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME,
      charset: 'utf8mb4',
      timezone: 'Z',
      connectionLimit: 5,
      queueLimit: 30,
      waitForConnections: true,
      connectTimeout: 10000,
      ...(process.env.DB_SSL === 'true'
        ? {
            ssl: {
              rejectUnauthorized: true,
              ...(process.env.DB_SSL_CA
                ? { ca: process.env.DB_SSL_CA.replaceAll('\\n', '\n') }
                : {}),
            },
          }
        : {}),
    });
    // Store/read TIMESTAMP columns consistently, regardless of the host timezone.
    pool.on('connection', (connection) => {
      connection.query("SET time_zone = '+00:00'", (error) => {
        if (error) connection.destroy();
      });
    });
  }
  return pool;
}

export async function closeDatabase() {
  if (pool) await pool.end();
  pool = undefined;
}
