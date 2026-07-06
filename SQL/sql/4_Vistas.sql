-- ====================================================================
-- 4. VISTAS
-- ====================================================================

-- ------------------------------------------------------------------
-- V1: Estado actual de todos los ejemplares
--     Como PRESTAMO solo tiene activos, si id_prestamo IS NOT NULL
--     el ejemplar está en préstamo. La fecha_fin indica si está vencido.
-- ------------------------------------------------------------------
CREATE OR REPLACE VIEW v_estado_ejemplares AS
SELECT
    e.cod_ejemplar,
    l.id_libro,
    l.titulo,
    l.editorial,
    t.isbn,
    ed.fecha_publicacion,
    t.num_estanteria,
    CASE
        WHEN e.id_prestamo IS NOT NULL AND p.fecha_fin < CURRENT_DATE
            THEN 'Vencido'
        WHEN e.id_prestamo IS NOT NULL
            THEN 'En préstamo'
        WHEN (SELECT COUNT(*) FROM TIENE t2 WHERE t2.isbn = t.isbn) = 1
            THEN 'Solo consulta en sala'
        ELSE 'Disponible'
    END                                      AS estado,
    p.fecha_fin                              AS fecha_devolucion_esperada,
    lc.num_lector                            AS num_lector_actual,
    lc.nombre || ' ' || lc.apellido          AS nombre_lector_actual,
    lc.telefono                              AS telefono_lector_actual,
    lc.email                                AS email_deudor
FROM      EJEMPLAR e
JOIN      TIENE    t   ON t.cod_ejemplar  = e.cod_ejemplar
JOIN      LIBRO    l   ON l.id_libro      = t.id_libro
JOIN      EDICION  ed  ON ed.isbn         = t.isbn
LEFT JOIN PRESTAMO p   ON p.id_prestamo   = e.id_prestamo
LEFT JOIN LECTOR_PRESTAMO_TIENE lpt ON lpt.id_prestamo = e.id_prestamo
LEFT JOIN LECTOR   lc  ON lc.num_lector   = lpt.num_lector;

SELECT * FROM v_estado_ejemplares;
-- ------------------------------------------------------------------
-- V2: Préstamos vencidos a la fecha actual
--     (todos los registros de PRESTAMO con fecha_fin < hoy son vencidos,
--      ya que PRESTAMO solo contiene préstamos activos)
-- ------------------------------------------------------------------
CREATE OR REPLACE VIEW v_prestamos_vencidos AS
SELECT
    p.id_prestamo,
    p.fecha_inicio,
    p.fecha_fin                             AS fecha_vencimiento,
    (CURRENT_DATE - p.fecha_fin)::INT       AS dias_de_mora,
    lc.num_lector,
    lc.nombre || ' ' || lc.apellido         AS nombre_deudor,
    lc.CUIL,
    lc.telefono,
    lc.email                                AS email_deudor,
    e.cod_ejemplar,
    t.isbn,
    l.titulo
FROM      PRESTAMO p
JOIN      LECTOR_PRESTAMO_TIENE lpt ON lpt.id_prestamo = p.id_prestamo
JOIN      LECTOR   lc               ON lc.num_lector   = lpt.num_lector
JOIN      EJEMPLAR e                ON e.id_prestamo   = p.id_prestamo
JOIN      TIENE    t                ON t.cod_ejemplar  = e.cod_ejemplar
JOIN      LIBRO    l                ON l.id_libro      = t.id_libro
WHERE p.fecha_fin < CURRENT_DATE;


-- ------------------------------------------------------------------
-- V3: Base para estadísticas mensuales (usa historial PRESTADO_A)
-- ------------------------------------------------------------------
CREATE OR REPLACE VIEW v_base_estadistica AS
SELECT
    EXTRACT(YEAR  FROM pa.fecha_inicio)::INT AS anio,
    EXTRACT(MONTH FROM pa.fecha_inicio)::INT AS mes,
    l.id_libro,
    l.titulo,
    l.editorial,
    a.id_autor,
    a.nombre || ' ' || a.apellido            AS autor,
    te.id_tema,
    te.descripcion_tema                      AS tema
FROM      PRESTADO_A  pa
JOIN      TIENE       t   ON t.cod_ejemplar = pa.cod_ejemplar
JOIN      LIBRO       l   ON l.id_libro     = t.id_libro
JOIN      ESCRIBIO    es  ON es.id_libro    = l.id_libro
JOIN      AUTOR       a   ON a.id_autor     = es.id_autor
JOIN      EDICION     ed  ON ed.isbn        = t.isbn
LEFT JOIN TRATA_DE    td  ON td.isbn        = ed.isbn
LEFT JOIN TEMA        te  ON te.id_tema     = td.id_tema;

SELECT * FROM v_base_estadistica
ORDER BY anio, mes;
