import { pool } from '../config/db';

interface FiltrosBusqueda {
  titulo?: string;
  autor?: string;
  tema?: string;
}

// Catalogo general: visible para lectores (alumno/docente/egresado) y bibliotecario.
// Muestra cuantos ejemplares hay y cuantos estan disponibles en este momento.
export async function buscarLibros(filtros: FiltrosBusqueda) {
  const condiciones: string[] = [];
  const valores: unknown[] = [];

  if (filtros.titulo) {
    valores.push(`%${filtros.titulo}%`);
    condiciones.push(`l.titulo ILIKE $${valores.length}`);
  }
  if (filtros.autor) {
    valores.push(`%${filtros.autor}%`);
    condiciones.push(`EXISTS (
      SELECT 1 FROM ESCRIBIO es JOIN AUTOR a ON a.id_autor = es.id_autor
      WHERE es.id_libro = l.id_libro
        AND (a.nombre || ' ' || a.apellido) ILIKE $${valores.length}
    )`);
  }
  if (filtros.tema) {
    valores.push(`%${filtros.tema}%`);
    condiciones.push(`EXISTS (
      SELECT 1 FROM EDICION ed
      JOIN TRATA_DE td ON td.isbn = ed.isbn
      JOIN TEMA t      ON t.id_tema = td.id_tema
      WHERE ed.id_libro = l.id_libro AND t.descripcion_tema ILIKE $${valores.length}
    )`);
  }

  const where = condiciones.length ? `WHERE ${condiciones.join(' AND ')}` : '';

  const { rows } = await pool.query(
    `SELECT
        l.id_libro, l.titulo, l.editorial, l.idioma,
        (SELECT COUNT(*) FROM TIENE t WHERE t.id_libro = l.id_libro)::INT AS total_ejemplares,
        (SELECT COUNT(*) FROM TIENE t JOIN EJEMPLAR e ON e.cod_ejemplar = t.cod_ejemplar
           WHERE t.id_libro = l.id_libro AND e.id_prestamo IS NULL)::INT AS ejemplares_disponibles
     FROM LIBRO l
     ${where}
     ORDER BY l.titulo
     LIMIT 100`,
    valores
  );
  return rows;
}

// Estado detallado de cada ejemplar de un libro (disponible / en prestamo / vencido / solo sala).
export async function estadoDeEjemplares(idLibro: number) {
  const { rows } = await pool.query(`SELECT * FROM fn_estado_ejemplares($1)`, [idLibro]);
  return rows;
}

interface NuevoLibro {
  titulo: string;
  editorial: string;
  idioma: string;
  autores: number[]; // ids de AUTOR ya existentes
}

// Alta de un libro nuevo. Solo lo puede invocar el bibliotecario (se valida en la ruta).
export async function crearLibro(datos: NuevoLibro) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const { rows } = await client.query(
      `INSERT INTO LIBRO (titulo, editorial, idioma) VALUES ($1,$2,$3) RETURNING id_libro`,
      [datos.titulo, datos.editorial, datos.idioma]
    );
    const idLibro: number = rows[0].id_libro;

    for (const idAutor of datos.autores ?? []) {
      await client.query(`INSERT INTO ESCRIBIO (id_libro, id_autor) VALUES ($1,$2)`, [idLibro, idAutor]);
    }

    await client.query('COMMIT');
    return { id_libro: idLibro };
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

// Lectores a notificar por mail al incorporarse un libro nuevo (fn_lectores_a_notificar
// devuelve unicamente la columna email, segun lo pedido).
export async function emailsANotificar(idLibro: number): Promise<string[]> {
  const { rows } = await pool.query(`SELECT * FROM fn_lectores_a_notificar($1)`, [idLibro]);
  return rows.map((r: { email: string }) => r.email);
}
