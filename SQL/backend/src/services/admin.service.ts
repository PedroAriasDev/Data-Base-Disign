import { pool } from '../config/db';

// Solo accesible por el administrador (se valida en la ruta).

export async function estadisticaMensual(anio: number, mes: number, criterio: string) {
  const { rows } = await pool.query(`SELECT * FROM fn_estadistica_mensual($1,$2,$3)`, [anio, mes, criterio]);
  return rows;
}

type TipoLog = 'bibliotecario' | 'lector' | 'todos';

// Log "especifico" del bibliotecario vs. log "general" de los lectores,
// segun lo pedido. 'todos' permite al admin ver tambien su propia actividad.
export async function obtenerLogs(tipo: TipoLog, limite = 200) {
  if (tipo === 'todos') {
    const { rows } = await pool.query(
      `SELECT id_log, tipo_usuario, id_usuario, nombre_usuario, metodo_http,
              endpoint, fecha_hora, ip_origen, exitosa
       FROM LOG_QUERY
       ORDER BY fecha_hora DESC
       LIMIT $1`,
      [limite]
    );
    return rows;
  }

  const { rows } = await pool.query(
    `SELECT id_log, tipo_usuario, id_usuario, nombre_usuario, metodo_http,
            endpoint, fecha_hora, ip_origen, exitosa
     FROM LOG_QUERY
     WHERE tipo_usuario = $1
     ORDER BY fecha_hora DESC
     LIMIT $2`,
    [tipo, limite]
  );
  return rows;
}

// Las 4 variables configurables: usuario/contrasena de bibliotecario y de administrador.
export async function actualizarCredencialesBibliotecario(usuario: string, contrasena: string) {
  await pool.query(
    `UPDATE BIBLIOTECARIO SET usuario = $1, contrasena = crypt($2, gen_salt('bf')) WHERE id = 1`,
    [usuario, contrasena]
  );
}

export async function actualizarCredencialesAdministrador(usuario: string, contrasena: string) {
  await pool.query(
    `UPDATE ADMINISTRADOR SET usuario = $1, contrasena = crypt($2, gen_salt('bf')) WHERE id = 1`,
    [usuario, contrasena]
  );
}
