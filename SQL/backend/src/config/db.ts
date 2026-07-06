import { Pool } from 'pg';
import { env } from './env';

// Pool de conexiones TCP hacia PostgreSQL (protocolo binario de Postgres sobre TCP).
// Toda la capa de servicios consulta exclusivamente a traves de este pool.
export const pool = new Pool({ connectionString: env.databaseUrl });

pool.on('error', (err) => {
  console.error('Error inesperado en el pool de conexiones de PostgreSQL:', err);
});
