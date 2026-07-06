-- ====================================================================
-- 3. TRIGGERS — RESTRICCIONES ADICIONALES
-- ====================================================================

-- ------------------------------------------------------------------
-- R1: Duración del préstamo según tipo de lector
--     Docente → 14 días | Alumno / Egresado → 7 días
-- ------------------------------------------------------------------
CREATE OR REPLACE FUNCTION trg_fn_validar_duracion_prestamo()
RETURNS TRIGGER AS $$
DECLARE
    v_fecha_inicio DATE;
    v_fecha_fin    DATE;
    v_esperada     INT;
BEGIN
    SELECT fecha_inicio, fecha_fin
    INTO   v_fecha_inicio, v_fecha_fin
    FROM   PRESTAMO
    WHERE  id_prestamo = NEW.id_prestamo;

    IF EXISTS (SELECT 1 FROM DOCENTE WHERE num_lector = NEW.num_lector) THEN
        v_esperada := 14;
    ELSE
        v_esperada := 7;
    END IF;

    IF (v_fecha_fin - v_fecha_inicio) <> v_esperada THEN
        RAISE EXCEPTION
            'Duración inválida para lector %. Esperado: % días, obtenido: % días.',
            NEW.num_lector, v_esperada, (v_fecha_fin - v_fecha_inicio);
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_validar_duracion_prestamo
BEFORE INSERT ON LECTOR_PRESTAMO_TIENE
FOR EACH ROW
EXECUTE FUNCTION trg_fn_validar_duracion_prestamo();


-- ------------------------------------------------------------------
-- R2: Un lector no puede tener dos ejemplares de la misma edición
--     en préstamos activos simultáneos
-- ------------------------------------------------------------------
CREATE OR REPLACE FUNCTION trg_fn_no_duplicar_edicion_por_lector()
RETURNS TRIGGER AS $$
DECLARE
    v_isbn       VARCHAR(20);
    v_num_lector INT;
    v_count      INT;
BEGIN
    IF NEW.id_prestamo IS NULL THEN
        RETURN NEW;
    END IF;

    SELECT t.isbn INTO v_isbn
    FROM   TIENE t
    WHERE  t.cod_ejemplar = NEW.cod_ejemplar;

    SELECT lpt.num_lector INTO v_num_lector
    FROM   LECTOR_PRESTAMO_TIENE lpt
    WHERE  lpt.id_prestamo = NEW.id_prestamo;

    IF v_num_lector IS NULL THEN
        RETURN NEW;
    END IF;

    SELECT COUNT(*) INTO v_count
    FROM   EJEMPLAR e
    JOIN   TIENE    t   ON t.cod_ejemplar   = e.cod_ejemplar
    JOIN   LECTOR_PRESTAMO_TIENE lpt ON lpt.id_prestamo = e.id_prestamo
    WHERE  t.isbn          = v_isbn
    AND    lpt.num_lector  = v_num_lector
    AND    e.cod_ejemplar <> NEW.cod_ejemplar
    AND    e.id_prestamo  IS NOT NULL;

    IF v_count > 0 THEN
        RAISE EXCEPTION
            'El lector % ya tiene un ejemplar de la edición "%" en préstamo activo.',
            v_num_lector, v_isbn;
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_no_duplicar_edicion_por_lector
BEFORE UPDATE OF id_prestamo ON EJEMPLAR
FOR EACH ROW
EXECUTE FUNCTION trg_fn_no_duplicar_edicion_por_lector();


-- ------------------------------------------------------------------
-- R3: Si solo existe un ejemplar de una edición, no puede prestarse
--     (solo consulta en sala)
-- ------------------------------------------------------------------
CREATE OR REPLACE FUNCTION trg_fn_unico_ejemplar_no_prestamo()
RETURNS TRIGGER AS $$
DECLARE
    v_isbn  VARCHAR(20);
    v_total INT;
BEGIN
    IF NEW.id_prestamo IS NULL THEN
        RETURN NEW;
    END IF;

    SELECT t.isbn INTO v_isbn
    FROM   TIENE t
    WHERE  t.cod_ejemplar = NEW.cod_ejemplar;

    SELECT COUNT(*) INTO v_total
    FROM   TIENE t
    WHERE  t.isbn = v_isbn;

    IF v_total = 1 THEN
        RAISE EXCEPTION
            'El ejemplar % es el único de la edición "%". Solo puede consultarse en sala.',
            NEW.cod_ejemplar, v_isbn;
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_unico_ejemplar_no_prestamo
BEFORE UPDATE OF id_prestamo ON EJEMPLAR
FOR EACH ROW
EXECUTE FUNCTION trg_fn_unico_ejemplar_no_prestamo();


-- ------------------------------------------------------------------
-- R4: Una materia puede tener como máximo 2 bibliografías
-- ------------------------------------------------------------------
CREATE OR REPLACE FUNCTION trg_fn_max_bibliografias_materia()
RETURNS TRIGGER AS $$
DECLARE
    v_count INT;
BEGIN
    SELECT COUNT(*) INTO v_count
    FROM   BIBLIOGRAFIA
    WHERE  cod_materia = NEW.cod_materia;

    IF v_count >= 2 THEN
        RAISE EXCEPTION
            'La materia % ya tiene 2 bibliografías asignadas (máximo permitido).',
            NEW.cod_materia;
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_max_bibliografias_materia
BEFORE INSERT ON BIBLIOGRAFIA
FOR EACH ROW
EXECUTE FUNCTION trg_fn_max_bibliografias_materia();


-- ------------------------------------------------------------------
-- R5: Un ejemplar solo puede estar en un préstamo al mismo tiempo
-- ------------------------------------------------------------------
CREATE OR REPLACE FUNCTION trg_fn_ejemplar_disponible()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.id_prestamo IS NOT NULL AND OLD.id_prestamo IS NOT NULL THEN
        RAISE EXCEPTION
            'El ejemplar % ya está en el préstamo activo %. Debe devolverse primero.',
            NEW.cod_ejemplar, OLD.id_prestamo;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_ejemplar_disponible
BEFORE UPDATE OF id_prestamo ON EJEMPLAR
FOR EACH ROW
EXECUTE FUNCTION trg_fn_ejemplar_disponible();


-- ------------------------------------------------------------------
-- R6 / R7: ALUMNO y EGRESADO son mutuamente exclusivos
--          (Docente puede ser egresado al mismo tiempo)
-- ------------------------------------------------------------------
CREATE OR REPLACE FUNCTION trg_fn_egresado_no_alumno_activo()
RETURNS TRIGGER AS $$
BEGIN
    IF EXISTS (SELECT 1 FROM ALUMNO WHERE num_lector = NEW.num_lector) THEN
        RAISE EXCEPTION
            'El lector % es alumno activo. Use sp_graduacion_alumno antes de registrarlo como egresado.',
            NEW.num_lector;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_egresado_no_alumno_activo
BEFORE INSERT ON EGRESADO
FOR EACH ROW
EXECUTE FUNCTION trg_fn_egresado_no_alumno_activo();

CREATE OR REPLACE FUNCTION trg_fn_alumno_no_egresado()
RETURNS TRIGGER AS $$
BEGIN
    IF EXISTS (SELECT 1 FROM EGRESADO WHERE num_lector = NEW.num_lector) THEN
        RAISE EXCEPTION
            'El lector % ya está registrado como egresado.',
            NEW.num_lector;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_alumno_no_egresado
BEFORE INSERT ON ALUMNO
FOR EACH ROW
EXECUTE FUNCTION trg_fn_alumno_no_egresado();

-- ------------------------------------------------------------------
-- R8: Validar formato de email y hashear la contraseña
--     antes de insertar/actualizar un LECTOR
-- ------------------------------------------------------------------
CREATE OR REPLACE FUNCTION trg_fn_validar_lector()
RETURNS TRIGGER AS $$
BEGIN
    -- Validación básica de formato de email
    IF NEW.email !~ '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$' THEN
        RAISE EXCEPTION 'Email inválido: %', NEW.email;
    END IF;

    -- Si la contraseña no parece un hash bcrypt ($2...), se hashea.
    -- Esto evita rehashear si ya viene hasheada (ej. en un UPDATE que no la toca).
    IF NEW.contrasena IS DISTINCT FROM OLD.contrasena
       OR TG_OP = 'INSERT' THEN
        IF NEW.contrasena !~ '^\$2[aby]\$' THEN
            NEW.contrasena := crypt(NEW.contrasena, gen_salt('bf'));
        END IF;
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_validar_lector
BEFORE INSERT OR UPDATE ON LECTOR
FOR EACH ROW
EXECUTE FUNCTION trg_fn_validar_lector();