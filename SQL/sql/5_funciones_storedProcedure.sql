-- ====================================================================
-- 5. FUNCIONES Y STORED PROCEDURES
-- ====================================================================

-- ------------------------------------------------------------------
-- F1: Listado de préstamos vencidos a una fecha dada
-- ------------------------------------------------------------------
CREATE OR REPLACE FUNCTION fn_prestamos_vencidos(
    p_fecha DATE DEFAULT CURRENT_DATE
)
RETURNS TABLE (
    id_prestamo       INT,
    fecha_inicio      DATE,
    fecha_vencimiento DATE,
    dias_de_mora      INT,
    num_lector        INT,
    nombre_deudor     TEXT,
    cuil              VARCHAR,
    telefono          VARCHAR,
    cod_ejemplar      INT,
    isbn              VARCHAR,
    titulo            VARCHAR
) AS $$
BEGIN
    RETURN QUERY
    SELECT
        p.id_prestamo,
        p.fecha_inicio,
        p.fecha_fin,
        (p_fecha - p.fecha_fin)::INT,
        lc.num_lector,
        (lc.nombre || ' ' || lc.apellido)::TEXT,
        lc.CUIL,
        lc.telefono,
        e.cod_ejemplar,
        t.isbn,
        l.titulo
    FROM      PRESTAMO p
    JOIN      LECTOR_PRESTAMO_TIENE lpt ON lpt.id_prestamo = p.id_prestamo
    JOIN      LECTOR   lc               ON lc.num_lector   = lpt.num_lector
    JOIN      EJEMPLAR e                ON e.id_prestamo   = p.id_prestamo
    JOIN      TIENE    t                ON t.cod_ejemplar  = e.cod_ejemplar
    JOIN      LIBRO    l                ON l.id_libro      = t.id_libro
    WHERE p.fecha_fin < p_fecha
    ORDER BY p.fecha_fin, lc.apellido;
END;
$$ LANGUAGE plpgsql;

-- Uso: SELECT * FROM fn_prestamos_vencidos();
--      SELECT * FROM fn_prestamos_vencidos('2026-06-27');


-- ------------------------------------------------------------------
-- F2: Estado de ejemplares filtrable por libro, autor, tema o docente
--     Todos los parámetros son opcionales (NULL = sin filtro)
-- ------------------------------------------------------------------
CREATE OR REPLACE FUNCTION fn_estado_ejemplares(
    p_id_libro    INT DEFAULT NULL,
    p_id_autor    INT DEFAULT NULL,
    p_id_tema     INT DEFAULT NULL,
    p_num_docente INT DEFAULT NULL
)
RETURNS TABLE (
    cod_ejemplar              INT,
    titulo                    VARCHAR,
    isbn                      VARCHAR,
    num_estanteria            INT,
    estado                    TEXT,
    fecha_devolucion_esperada DATE,
    nombre_lector_actual      TEXT
) AS $$
BEGIN
    RETURN QUERY
    SELECT
        e.cod_ejemplar,
        l.titulo,
        t.isbn,
        t.num_estanteria,
        CASE
            WHEN e.id_prestamo IS NOT NULL AND p.fecha_fin < CURRENT_DATE
                THEN ('Vencido — debía devolverse el ' || p.fecha_fin::TEXT)::TEXT
            WHEN e.id_prestamo IS NOT NULL
                THEN 'En préstamo'::TEXT
            WHEN (SELECT COUNT(*) FROM TIENE t2 WHERE t2.isbn = t.isbn) = 1
                THEN 'Solo consulta en sala'::TEXT
            ELSE 'Disponible'::TEXT
        END,
        p.fecha_fin,
        CASE WHEN lc.num_lector IS NOT NULL
             THEN (lc.nombre || ' ' || lc.apellido)::TEXT
             ELSE NULL
        END
    FROM      EJEMPLAR e
    JOIN      TIENE    t   ON t.cod_ejemplar  = e.cod_ejemplar
    JOIN      LIBRO    l   ON l.id_libro      = t.id_libro
    JOIN      EDICION  ed  ON ed.isbn         = t.isbn
    LEFT JOIN PRESTAMO p   ON p.id_prestamo   = e.id_prestamo
    LEFT JOIN LECTOR_PRESTAMO_TIENE lpt ON lpt.id_prestamo = e.id_prestamo
    LEFT JOIN LECTOR   lc  ON lc.num_lector   = lpt.num_lector
    WHERE
        (p_id_libro    IS NULL OR l.id_libro = p_id_libro)
        AND
        (p_id_autor    IS NULL OR EXISTS (
            SELECT 1 FROM ESCRIBIO es
            WHERE es.id_libro = l.id_libro AND es.id_autor = p_id_autor
        ))
        AND
        (p_id_tema     IS NULL OR EXISTS (
            SELECT 1 FROM TRATA_DE td
            WHERE td.isbn = t.isbn AND td.id_tema = p_id_tema
        ))
        AND
        (p_num_docente IS NULL OR EXISTS (
            SELECT 1 FROM RECOMENDADO_POR rp
            WHERE rp.id_libro = l.id_libro AND rp.num_lector = p_num_docente
        ))
    ORDER BY l.titulo, e.cod_ejemplar;
END;
$$ LANGUAGE plpgsql;

-- Uso: SELECT * FROM fn_estado_ejemplares(p_id_libro := 4);
--      SELECT * FROM fn_estado_ejemplares(p_id_autor := 1);
--      SELECT * FROM fn_estado_ejemplares(p_id_tema  := 3);
--      SELECT * FROM fn_estado_ejemplares(p_num_docente := 1);


-- ------------------------------------------------------------------
-- F3: Estadística mensual con comparativa al mismo mes del año anterior
--     Criterios: 'titulo' | 'autor' | 'editorial' | 'tema'
-- ------------------------------------------------------------------
CREATE OR REPLACE FUNCTION fn_estadistica_mensual(
    p_anio     INT,
    p_mes      INT,
    p_criterio VARCHAR DEFAULT 'titulo'
)
RETURNS TABLE (
    criterio             TEXT,
    prestamos_mes_actual BIGINT,
    prestamos_anio_ant   BIGINT,
    variacion_porcentual NUMERIC
) AS $$
BEGIN
    IF p_criterio NOT IN ('titulo','autor','editorial','tema') THEN
        RAISE EXCEPTION 'Criterio inválido: "%". Use: titulo, autor, editorial, tema.', p_criterio;
    END IF;

    RETURN QUERY
    WITH datos AS (
        SELECT
            CASE p_criterio
                WHEN 'titulo'    THEN titulo
                WHEN 'autor'     THEN autor
                WHEN 'editorial' THEN editorial
                WHEN 'tema'      THEN COALESCE(tema, 'Sin tema')
            END AS criterio_val,
            anio,
            mes
        FROM v_base_estadistica
        WHERE (anio = p_anio     AND mes = p_mes)
           OR (anio = p_anio - 1 AND mes = p_mes)
    )
    SELECT
        criterio_val::TEXT,
        COUNT(*) FILTER (WHERE anio = p_anio)::BIGINT     AS prestamos_mes_actual,
        COUNT(*) FILTER (WHERE anio = p_anio - 1)::BIGINT AS prestamos_anio_ant,
        ROUND(
            (COUNT(*) FILTER (WHERE anio = p_anio)::NUMERIC
             - COUNT(*) FILTER (WHERE anio = p_anio - 1)::NUMERIC)
            / NULLIF(COUNT(*) FILTER (WHERE anio = p_anio - 1)::NUMERIC, 0)
            * 100
        , 2) AS variacion_porcentual
    FROM datos
    GROUP BY criterio_val
    HAVING COUNT(*) FILTER (WHERE anio = p_anio) > 0
    ORDER BY prestamos_mes_actual DESC;
END;
$$ LANGUAGE plpgsql;

-- Uso: SELECT * FROM fn_estadistica_mensual(2023, 5, 'autor');
--      SELECT * FROM fn_estadistica_mensual(2025, 4, 'editorial');


-- ------------------------------------------------------------------
-- F4 (principal): Lectores a notificar al incorporar un libro nuevo
--
--   Retorna lectores que hayan pedido prestado TODOS los libros
--   de al menos uno de los autores del libro nuevo.
--   Usa doble negación (equivalente al cuantificador universal ∀):
--   "no existe un libro del autor que el lector NO haya pedido"
-- ------------------------------------------------------------------
CREATE OR REPLACE FUNCTION fn_lectores_a_notificar(p_id_libro INT)
RETURNS TABLE (
    email VARCHAR
) AS $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM LIBRO WHERE id_libro = p_id_libro) THEN
        RAISE EXCEPTION 'El libro % no existe.', p_id_libro;
    END IF;

    RETURN QUERY
    SELECT DISTINCT lc.email
    FROM  ESCRIBIO e_nuevo
    JOIN  LECTOR   lc ON TRUE
    WHERE e_nuevo.id_libro = p_id_libro
      AND EXISTS (
          SELECT 1 FROM ESCRIBIO
          WHERE id_autor  = e_nuevo.id_autor
            AND id_libro <> p_id_libro
      )
      AND NOT EXISTS (
          SELECT 1
          FROM   ESCRIBIO e_otros
          WHERE  e_otros.id_autor  = e_nuevo.id_autor
            AND  e_otros.id_libro <> p_id_libro
            AND  NOT EXISTS (
                SELECT 1
                FROM   PRESTADO_A pa
                JOIN   TIENE      t ON t.cod_ejemplar = pa.cod_ejemplar
                WHERE  t.id_libro    = e_otros.id_libro
                  AND  pa.num_lector = lc.num_lector
            )
      )
    ORDER BY lc.email;
END;
$$ LANGUAGE plpgsql;
-- Uso: SELECT * FROM fn_lectores_a_notificar(7);


-- ------------------------------------------------------------------
-- SP1: Registrar un nuevo préstamo (con transacción)
--
--   1. Valida lector y ejemplares
--   2. Calcula fecha_fin según tipo de lector (R1)
--   3. Inserta en PRESTAMO y LECTOR_PRESTAMO_TIENE
--   4. Actualiza EJEMPLAR.id_prestamo → los triggers R2, R3, R5 se
--      disparan aquí automáticamente
--   NOTA: NO inserta en PRESTADO_A (eso ocurre solo al devolver)
-- ------------------------------------------------------------------
CREATE OR REPLACE PROCEDURE sp_registrar_prestamo(
    p_num_lector     INT,
    p_cod_ejemplares INT[]
)
LANGUAGE plpgsql AS $$
DECLARE
    v_id_prestamo  INT;
    v_fecha_inicio DATE := CURRENT_DATE;
    v_fecha_fin    DATE;
    v_duracion     INT;
    v_cod          INT;
BEGIN
    -- Verificar que el lector existe
    IF NOT EXISTS (SELECT 1 FROM LECTOR WHERE num_lector = p_num_lector) THEN
        RAISE EXCEPTION 'El lector % no existe.', p_num_lector;
    END IF;

    -- Duración del préstamo según tipo de lector (R1)
    IF EXISTS (SELECT 1 FROM DOCENTE WHERE num_lector = p_num_lector) THEN
        v_duracion := 14;
    ELSE
        v_duracion := 7;
    END IF;
    v_fecha_fin := v_fecha_inicio + v_duracion;

    -- Validar disponibilidad de cada ejemplar
    FOREACH v_cod IN ARRAY p_cod_ejemplares LOOP
        IF NOT EXISTS (SELECT 1 FROM EJEMPLAR WHERE cod_ejemplar = v_cod) THEN
            RAISE EXCEPTION 'El ejemplar % no existe.', v_cod;
        END IF;
        IF EXISTS (
            SELECT 1 FROM EJEMPLAR WHERE cod_ejemplar = v_cod AND id_prestamo IS NOT NULL
        ) THEN
            RAISE EXCEPTION 'El ejemplar % ya está en préstamo activo.', v_cod;
        END IF;
    END LOOP;

    -- Crear el préstamo activo
    INSERT INTO PRESTAMO (fecha_inicio, fecha_fin)
    VALUES (v_fecha_inicio, v_fecha_fin)
    RETURNING id_prestamo INTO v_id_prestamo;

    -- Asociar lector (el trigger R1 valida la duración aquí)
    INSERT INTO LECTOR_PRESTAMO_TIENE (num_lector, id_prestamo)
    VALUES (p_num_lector, v_id_prestamo);

    -- Asignar cada ejemplar al préstamo
    -- Los triggers R2 (edición duplicada), R3 (único ejemplar) y
    -- R5 (ya prestado) se disparan automáticamente en este UPDATE
    FOREACH v_cod IN ARRAY p_cod_ejemplares LOOP
        UPDATE EJEMPLAR
        SET    id_prestamo = v_id_prestamo
        WHERE  cod_ejemplar = v_cod;
    END LOOP;

    RAISE NOTICE 'Préstamo % registrado. Vence el %.', v_id_prestamo, v_fecha_fin;

EXCEPTION
    WHEN OTHERS THEN
        RAISE;
END;
$$;

-- Uso:
--   BEGIN;
--     CALL sp_registrar_prestamo(3, ARRAY[ 123 ]);
--   COMMIT;


-- ------------------------------------------------------------------
-- SP2: Registrar la devolución de un préstamo completo (H4)
--
--   Todos los libros se devuelven al mismo tiempo.
--   Flujo:
--     1. Obtener datos del préstamo activo (lector + ejemplares + fechas)
--     2. INSERT en PRESTADO_A por cada ejemplar  ← mueve al historial
--     3. Liberar ejemplares: EJEMPLAR.id_prestamo = NULL
--     4. DELETE en LECTOR_PRESTAMO_TIENE
--     5. DELETE en PRESTAMO  ← el préstamo activo desaparece
-- ------------------------------------------------------------------
CREATE OR REPLACE PROCEDURE sp_registrar_devolucion(p_id_prestamo INT)
LANGUAGE plpgsql AS $$
DECLARE
    v_fecha_devolucion DATE := CURRENT_DATE;
    v_num_lector       INT;
    v_fecha_inicio     DATE;
    v_fecha_fin        DATE;
    v_cod              INT;
BEGIN
    -- Verificar que el préstamo activo existe
    IF NOT EXISTS (SELECT 1 FROM PRESTAMO WHERE id_prestamo = p_id_prestamo) THEN
        RAISE EXCEPTION 'El préstamo % no existe o ya fue devuelto.', p_id_prestamo;
    END IF;

    -- Obtener datos del préstamo antes de eliminarlo
    SELECT p.fecha_inicio, p.fecha_fin
    INTO   v_fecha_inicio, v_fecha_fin
    FROM   PRESTAMO p
    WHERE  p.id_prestamo = p_id_prestamo;

    SELECT lpt.num_lector
    INTO   v_num_lector
    FROM   LECTOR_PRESTAMO_TIENE lpt
    WHERE  lpt.id_prestamo = p_id_prestamo;

    -- Para cada ejemplar del préstamo:
    FOR v_cod IN
        SELECT cod_ejemplar FROM EJEMPLAR WHERE id_prestamo = p_id_prestamo
    LOOP
        -- 1. Mover al historial en PRESTADO_A
        INSERT INTO PRESTADO_A
            (cod_ejemplar, num_lector, fecha_inicio, fecha_devolucion, fecha_final)
        VALUES
            (v_cod, v_num_lector, v_fecha_inicio, v_fecha_devolucion, v_fecha_fin);

        -- 2. Liberar el ejemplar
        UPDATE EJEMPLAR
        SET    id_prestamo = NULL
        WHERE  cod_ejemplar = v_cod;
    END LOOP;

    -- 3. Eliminar de LECTOR_PRESTAMO_TIENE
    DELETE FROM LECTOR_PRESTAMO_TIENE
    WHERE  id_prestamo = p_id_prestamo;

    -- 4. Eliminar el préstamo activo (ya no existe en PRESTAMO)
    DELETE FROM PRESTAMO
    WHERE  id_prestamo = p_id_prestamo;

    RAISE NOTICE 'Préstamo % devuelto el %. Movido a historial (PRESTADO_A).', p_id_prestamo, v_fecha_devolucion;

EXCEPTION
    WHEN OTHERS THEN
        RAISE;
END;
$$;

-- Uso:
--   BEGIN;
--     CALL sp_registrar_devolucion(1);
--   COMMIT;


-- ------------------------------------------------------------------
-- SP3: Graduación de un alumno → pasa a egresado (R6)
--      Elimina su libreta y registra la fecha de egreso
-- ------------------------------------------------------------------
CREATE OR REPLACE PROCEDURE sp_graduacion_alumno(
    p_num_lector   INT,
    p_fecha_egreso DATE DEFAULT CURRENT_DATE
)
LANGUAGE plpgsql AS $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM ALUMNO WHERE num_lector = p_num_lector) THEN
        RAISE EXCEPTION 'El lector % no está registrado como alumno activo.', p_num_lector;
    END IF;

    -- Eliminar de ALUMNO (libreta universitaria queda sin efecto)
    DELETE FROM ALUMNO WHERE num_lector = p_num_lector;

    -- Registrar como egresado (trigger ya no bloqueará, se eliminó de ALUMNO)
    INSERT INTO EGRESADO (num_lector, fecha_egreso)
    VALUES (p_num_lector, p_fecha_egreso);

    RAISE NOTICE 'Lector % graduado el %.', p_num_lector, p_fecha_egreso;
END;
$$;
