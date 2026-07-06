-- ====================================================================
-- 2. DISEÑO FÍSICO — ÍNDICES
-- ====================================================================

-- Estado de ejemplares (préstamo activo)
CREATE INDEX idx_ejemplar_prestamo   ON EJEMPLAR(id_prestamo);

-- Búsqueda de ejemplares por edición y libro
CREATE INDEX idx_tiene_isbn          ON TIENE(isbn);
CREATE INDEX idx_tiene_id_libro      ON TIENE(id_libro);

-- Préstamos vencidos (todos activos, filtrados por fecha_fin)
CREATE INDEX idx_prestamo_vencidos   ON PRESTAMO(fecha_fin);

-- Estadísticas históricas por lector y fecha
CREATE INDEX idx_prestado_a_lector   ON PRESTADO_A(num_lector);
CREATE INDEX idx_prestado_a_fecha    ON PRESTADO_A(fecha_inicio);

-- Libros por autor (fn_lectores_a_notificar y filtros)
CREATE INDEX idx_escribio_autor      ON ESCRIBIO(id_autor);

-- Ediciones por tema
CREATE INDEX idx_trata_de_tema       ON TRATA_DE(id_tema);

-- Préstamo → lector
CREATE INDEX idx_lpt_prestamo        ON LECTOR_PRESTAMO_TIENE(id_prestamo);

-- Libros recomendados por docente
CREATE INDEX idx_recomendado_docente ON RECOMENDADO_POR(num_lector);

-----------------------------------------------------------------------
-- Web app
-----------------------------------------------------------------------

CREATE INDEX idx_log_tipo_fecha ON LOG_QUERY(tipo_usuario, fecha_hora DESC);
CREATE INDEX idx_log_usuario     ON LOG_QUERY(tipo_usuario, id_usuario);