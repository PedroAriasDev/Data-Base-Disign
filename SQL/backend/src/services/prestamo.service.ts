import { pool } from '../config/db';

// Solo el bibliotecario puede invocar estas funciones (se valida en la ruta).
// Cada operacion corre dentro de una transaccion explicita: si el SP de Postgres
// lanza una excepcion (por algun trigger: R1, R2, R3 o R5), se hace ROLLBACK
// y el error se propaga al cliente HTTP con un mensaje claro.

export async function registrarPrestamo(numLector: number, codEjemplares: number[]) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query(`CALL sp_registrar_prestamo($1, $2)`, [numLector, codEjemplares]);
    await client.query('COMMIT');
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

export async function registrarDevolucion(idPrestamo: number) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query(`CALL sp_registrar_devolucion($1)`, [idPrestamo]);
    await client.query('COMMIT');
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

// fn_prestamos_vencidos tiene DEFAULT CURRENT_DATE: si no se pasa fecha,
// se omite el parametro en la llamada para que Postgres use su propio default
// (pasar NULL explicito rompe la comparacion de fechas).
export async function prestamosVencidos(fecha?: string) {
  const query = fecha ? `SELECT * FROM fn_prestamos_vencidos($1)` : `SELECT * FROM fn_prestamos_vencidos()`;
  const { rows } = await pool.query(query, fecha ? [fecha] : []);
  return rows;
}
