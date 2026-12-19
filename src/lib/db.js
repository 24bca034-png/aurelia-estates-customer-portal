import mysql from 'mysql2/promise';

const globalForDb = globalThis;

function createPool() {
  const host = process.env.DB_HOST || 'localhost';
  const port = Number(process.env.DB_PORT || 3306);
  const user = process.env.DB_USER || 'root';
  const password = process.env.DB_PASSWORD ?? '';
  const database = process.env.DB_NAME || 'aurelia_estates';

  const sslEnabled = process.env.DB_SSL === 'true';
  const caBase64 = process.env.DB_SSL_CA_BASE64;
  const sslConfig = sslEnabled
    ? {
        minVersion: 'TLSv1.2',
        rejectUnauthorized: true,
        ...(caBase64 ? { ca: Buffer.from(caBase64, 'base64').toString('utf8') } : {}),
      }
    : undefined;

  return mysql.createPool({
    host,
    port,
    user,
    password,
    database,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    connectTimeout: 10000,
    ssl: sslConfig,
  });
}

export const pool = globalForDb.__aureliaMysqlPool || createPool();
if (process.env.NODE_ENV !== 'production') {
  globalForDb.__aureliaMysqlPool = pool;
}

export async function query(sql, params = []) {
  const [rows] = await pool.execute(sql, params);
  return rows;
}
