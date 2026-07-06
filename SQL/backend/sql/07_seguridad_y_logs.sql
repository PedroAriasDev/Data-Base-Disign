-- ================================================================
-- 07_seguridad_y_logs.sql
-- Tablas de soporte para la capa de aplicación:
--   - ADMINISTRADOR  (singleton: 1 sola fila, usuario+contraseña)
--   - BIBLIOTECARIO  (singleton: 1 sola fila, usuario+contraseña)
--   - LOG_QUERY      (auditoría de todas las acciones del sistema)
-- ================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ----------------------------------------------------------------
-- ADMINISTRADOR — única fila, las credenciales se modifican con
-- UPDATE desde el propio panel de administrador.
-- ----------------------------------------------------------------
CREATE TABLE IF NOT EXISTS ADMINISTRADOR (
    id         INT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
    usuario    VARCHAR(50) NOT NULL,
    contrasena VARCHAR(60) NOT NULL   -- hash bcrypt (pgcrypto)
);

-- ----------------------------------------------------------------
-- BIBLIOTECARIO — única fila, idem.
-- ----------------------------------------------------------------
CREATE TABLE IF NOT EXISTS BIBLIOTECARIO (
    id         INT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
    usuario    VARCHAR(50) NOT NULL,
    contrasena VARCHAR(60) NOT NULL
);

-- Credenciales iniciales (CAMBIAR en producción desde el panel admin)
INSERT INTO ADMINISTRADOR (id, usuario, contrasena)
VALUES (1, 'admin', crypt('CambiarEsta123!', gen_salt('bf')))
ON CONFLICT (id) DO NOTHING;

INSERT INTO BIBLIOTECARIO (id, usuario, contrasena)
VALUES (1, 'bibliotecario', crypt('CambiarEsta456!', gen_salt('bf')))
ON CONFLICT (id) DO NOTHING;

-- ----------------------------------------------------------------
-- LOG_QUERY — auditoría general
--   tipo_usuario distingue el log "general" (lector) del
--   log "específico" del bibliotecario, y el del administrador.
--   'anonimo' cubre intentos de login fallidos antes de autenticar.
-- ----------------------------------------------------------------
CREATE TABLE IF NOT EXISTS LOG_QUERY (
    id_log         SERIAL PRIMARY KEY,
    tipo_usuario   VARCHAR(20) NOT NULL
                   CHECK (tipo_usuario IN ('lector','bibliotecario','administrador','anonimo')),
    id_usuario     INT,
    nombre_usuario VARCHAR(150),
    metodo_http    VARCHAR(10)  NOT NULL,
    endpoint       VARCHAR(300) NOT NULL,
    query_resumen  TEXT,
    fecha_hora     TIMESTAMP NOT NULL DEFAULT NOW(),
    ip_origen      VARCHAR(50),
    exitosa        BOOLEAN DEFAULT TRUE
);

CREATE INDEX IF NOT EXISTS idx_log_tipo_fecha ON LOG_QUERY(tipo_usuario, fecha_hora DESC);
CREATE INDEX IF NOT EXISTS idx_log_usuario     ON LOG_QUERY(tipo_usuario, id_usuario);
