import { pool } from '../config/db';
import { firmarToken } from '../utils/jwt';
import { JwtPayload, RolLector } from '../types';

interface DatosRegistroLector {
  nombre: string;
  apellido: string;
  cuil: string;
  telefono: string;
  email: string;
  contrasena: string;
  rol: string;
  subrol?: string;
  libreta_universitaria?: string; // obligatorio si rol = 'alumno'
  fecha_egreso?: string;          // obligatorio si rol = 'egresado'
}

function errorHttp(mensaje: string, status: number) {
  return Object.assign(new Error(mensaje), { status });
}

// Registro de un nuevo lector (alumno, docente o egresado) desde la landing.
// Inserta primero en LECTOR y luego en la subtabla correspondiente, dentro de
// una unica transaccion para garantizar consistencia (si falla el subtipo,
// no debe quedar un LECTOR "huerfano" sin rol).
export async function registrarLector(datos: DatosRegistroLector) {
  const rolFinal = (datos.rol === 'lector' && datos.subrol)
        ? datos.subrol
        : datos.rol;

  const rolesValidos: RolLector[] = ['alumno', 'docente', 'egresado'];
  if (!rolesValidos.includes(rolFinal as RolLector)) {
      throw errorHttp('El rol debe ser alumno, docente o egresado.', 400);
  }

  datos.rol = rolFinal as RolLector;
  if (!['alumno', 'docente', 'egresado'].includes(datos.rol)) {
    throw errorHttp('El rol debe ser alumno, docente o egresado.', 400);
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const { rows } = await client.query(
      `INSERT INTO LECTOR (nombre, apellido, CUIL, telefono, email, contrasena)
       VALUES ($1,$2,$3,$4,$5,$6) RETURNING num_lector`,
      [datos.nombre, datos.apellido, datos.cuil, datos.telefono, datos.email, datos.contrasena]
    );
    const numLector: number = rows[0].num_lector;

    if (datos.rol === 'alumno') {
      if (!datos.libreta_universitaria) {
        throw errorHttp('La libreta universitaria es obligatoria para alumnos.', 400);
      }
      await client.query(
        `INSERT INTO ALUMNO (num_lector, libreta_universitaria) VALUES ($1,$2)`,
        [numLector, datos.libreta_universitaria]
      );
    } else if (datos.rol === 'docente') {
      await client.query(`INSERT INTO DOCENTE (num_lector) VALUES ($1)`, [numLector]);
    } else {
      if (!datos.fecha_egreso) {
        throw errorHttp('La fecha de egreso es obligatoria para egresados.', 400);
      }
      await client.query(
        `INSERT INTO EGRESADO (num_lector, fecha_egreso) VALUES ($1,$2)`,
        [numLector, datos.fecha_egreso]
      );
    }

    await client.query('COMMIT');
    return { num_lector: numLector, rol: datos.rol };
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

// Login de lector: valida con pgcrypto (crypt) contra el hash almacenado.
export async function loginLector(email: string, contrasena: string) {
  const { rows } = await pool.query(
    `SELECT l.num_lector, l.nombre, l.apellido,
            (SELECT TRUE FROM DOCENTE  d WHERE d.num_lector = l.num_lector) AS es_docente,
            (SELECT TRUE FROM ALUMNO   a WHERE a.num_lector = l.num_lector) AS es_alumno,
            (SELECT TRUE FROM EGRESADO e WHERE e.num_lector = l.num_lector) AS es_egresado
     FROM LECTOR l
     WHERE l.email = $1 AND l.contrasena = crypt($2, l.contrasena)`,
    [email, contrasena]
  );

  if (rows.length === 0) {
    throw errorHttp('Email o contrasena incorrectos.', 401);
  }

  const r = rows[0];
  const subrol: RolLector = r.es_docente ? 'docente' : r.es_alumno ? 'alumno' : 'egresado';

  const payload: JwtPayload = {
    id: r.num_lector,
    rol: 'lector',
    subrol,
    nombre: `${r.nombre} ${r.apellido}`,
  };
  return { token: firmarToken(payload), usuario: payload };
}

export async function loginBibliotecario(usuario: string, contrasena: string) {
  const { rows } = await pool.query(
    `SELECT id, usuario FROM BIBLIOTECARIO WHERE usuario = $1 AND contrasena = crypt($2, contrasena)`,
    [usuario, contrasena]
  );
  if (rows.length === 0) throw errorHttp('Usuario o contrasena incorrectos.', 401);

  const payload: JwtPayload = { id: rows[0].id, rol: 'bibliotecario', nombre: rows[0].usuario };
  return { token: firmarToken(payload), usuario: payload };
}

export async function loginAdministrador(usuario: string, contrasena: string) {
  const { rows } = await pool.query(
    `SELECT id, usuario FROM ADMINISTRADOR WHERE usuario = $1 AND contrasena = crypt($2, contrasena)`,
    [usuario, contrasena]
  );
  if (rows.length === 0) throw errorHttp('Usuario o contrasena incorrectos.', 401);

  const payload: JwtPayload = { id: rows[0].id, rol: 'administrador', nombre: rows[0].usuario };
  return { token: firmarToken(payload), usuario: payload };
}
