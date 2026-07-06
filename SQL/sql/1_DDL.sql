-- ====================================================================
-- 1. DDL — CREACIÓN DE TABLAS
-- ====================================================================
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE AUTOR (
    id_autor           SERIAL       PRIMARY KEY,
    nombre             VARCHAR(100) NOT NULL,
    apellido           VARCHAR(100) NOT NULL,
    nombre_de_fantasia VARCHAR(100),
    fecha_nacimiento   DATE,
    biografia          TEXT
);

CREATE TABLE LIBRO (
    id_libro  SERIAL       PRIMARY KEY,
    titulo    VARCHAR(255) NOT NULL,
    editorial VARCHAR(150) NOT NULL,
    idioma    VARCHAR(50)  NOT NULL
);

CREATE TABLE INDICE (
    cod_indice SERIAL PRIMARY KEY
);

CREATE TABLE EDICION (
    isbn              VARCHAR(20) PRIMARY KEY,
    id_libro          INT         NOT NULL,
    fecha_publicacion DATE        NOT NULL,
    cod_indice        INT         NOT NULL,
    FOREIGN KEY (id_libro)   REFERENCES LIBRO(id_libro)    ON DELETE RESTRICT,
    FOREIGN KEY (cod_indice) REFERENCES INDICE(cod_indice) ON DELETE RESTRICT
);

-- CK secundaria: (cod_indice, num_capitulo)
CREATE TABLE CAPITULO (
    id_capitulo  SERIAL       PRIMARY KEY,
    num_capitulo INT          NOT NULL,
    nombre       VARCHAR(200) NOT NULL,
    pagina       INT          NOT NULL CHECK (pagina > 0),
    descripcion  TEXT,
    cod_indice   INT          NOT NULL,
    UNIQUE (cod_indice, num_capitulo),
    FOREIGN KEY (cod_indice) REFERENCES INDICE(cod_indice) ON DELETE CASCADE
);

CREATE TABLE TEMA (
    id_tema          SERIAL       PRIMARY KEY,
    descripcion_tema VARCHAR(200) NOT NULL UNIQUE
);

CREATE TABLE PALABRA_CLAVE (
    id_palabra SERIAL       PRIMARY KEY,
    palabra    VARCHAR(100) NOT NULL UNIQUE
);

CREATE TABLE MATERIA (
    cod_materia SERIAL       PRIMARY KEY,
    nombre      VARCHAR(200) NOT NULL
);

CREATE TABLE BIBLIOGRAFIA (
    id_bibliografia SERIAL PRIMARY KEY,
    cod_materia     INT    NOT NULL,
    FOREIGN KEY (cod_materia) REFERENCES MATERIA(cod_materia) ON DELETE RESTRICT
);

CREATE TABLE BIBLIOGRAFIA_OBLIGATORIA (
    id_bibliografia INT PRIMARY KEY,
    FOREIGN KEY (id_bibliografia) REFERENCES BIBLIOGRAFIA(id_bibliografia) ON DELETE CASCADE
);

CREATE TABLE BIBLIOGRAFIA_OPTATIVA (
    id_bibliografia INT PRIMARY KEY,
    FOREIGN KEY (id_bibliografia) REFERENCES BIBLIOGRAFIA(id_bibliografia) ON DELETE CASCADE
);

-- ---- Lectores (jerarquía de subtipos) -----------------------------

CREATE TABLE LECTOR (
    num_lector  INT          GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nombre      VARCHAR(100) NOT NULL,
    apellido    VARCHAR(100) NOT NULL,
    CUIL        VARCHAR(13)  NOT NULL UNIQUE,
    telefono    VARCHAR(20)  NOT NULL,
    email       VARCHAR(150) NOT NULL UNIQUE,
    contrasena  VARCHAR(60)  NOT NULL   -- hash bcrypt (pgcrypto), nunca texto plano
);

CREATE TABLE DOCENTE (
    num_lector INT PRIMARY KEY,
    FOREIGN KEY (num_lector) REFERENCES LECTOR(num_lector) ON DELETE CASCADE
);

CREATE TABLE ALUMNO (
    num_lector            INT         PRIMARY KEY,
    libreta_universitaria VARCHAR(20) NOT NULL UNIQUE,
    FOREIGN KEY (num_lector) REFERENCES LECTOR(num_lector) ON DELETE CASCADE
);

-- EGRESADO es exclusivo con ALUMNO (trigger trg_egresado_no_alumno_activo)
CREATE TABLE EGRESADO (
    num_lector   INT  PRIMARY KEY,
    fecha_egreso DATE NOT NULL,
    FOREIGN KEY (num_lector) REFERENCES LECTOR(num_lector) ON DELETE CASCADE
);

-- ---- Préstamos activos --------------------------------------------
-- IMPORTANTE: PRESTAMO solo contiene préstamos ACTIVOS.
-- Al devolver, el registro se mueve a PRESTADO_A y se elimina de aquí.
-- Por eso no existe columna fecha_devolucion: si el registro existe, está activo.
CREATE TABLE PRESTAMO (
    id_prestamo  SERIAL PRIMARY KEY,
    fecha_inicio DATE   NOT NULL DEFAULT CURRENT_DATE,
    fecha_fin    DATE   NOT NULL   -- fecha límite de devolución
);

-- Un préstamo pertenece a exactamente un lector (UNIQUE en id_prestamo)
CREATE TABLE LECTOR_PRESTAMO_TIENE (
    num_lector  INT NOT NULL,
    id_prestamo INT NOT NULL,
    PRIMARY KEY (num_lector, id_prestamo),
    UNIQUE      (id_prestamo),
    FOREIGN KEY (num_lector)  REFERENCES LECTOR(num_lector)    ON DELETE RESTRICT,
    FOREIGN KEY (id_prestamo) REFERENCES PRESTAMO(id_prestamo) ON DELETE CASCADE
);

-- id_prestamo NULL → disponible en estantería
-- id_prestamo NOT NULL → en préstamo activo
CREATE TABLE EJEMPLAR (
    cod_ejemplar SERIAL PRIMARY KEY,
    id_prestamo  INT,
    FOREIGN KEY (id_prestamo) REFERENCES PRESTAMO(id_prestamo) ON DELETE SET NULL
);

-- ---- Interrelaciones ----------------------------------------------

CREATE TABLE ESCRIBIO (
    id_libro INT NOT NULL,
    id_autor INT NOT NULL,
    PRIMARY KEY (id_libro, id_autor),
    FOREIGN KEY (id_libro) REFERENCES LIBRO(id_libro) ON DELETE CASCADE,
    FOREIGN KEY (id_autor) REFERENCES AUTOR(id_autor) ON DELETE RESTRICT
);

-- PK: (cod_ejemplar, id_libro) | CK2: (cod_ejemplar, isbn)
CREATE TABLE TIENE (
    cod_ejemplar   INT         NOT NULL,
    id_libro       INT         NOT NULL,
    isbn           VARCHAR(20) NOT NULL,
    num_estanteria INT         NOT NULL,
    PRIMARY KEY (cod_ejemplar, id_libro),
    UNIQUE      (cod_ejemplar, isbn),
    FOREIGN KEY (cod_ejemplar) REFERENCES EJEMPLAR(cod_ejemplar) ON DELETE CASCADE,
    FOREIGN KEY (id_libro)     REFERENCES LIBRO(id_libro)         ON DELETE RESTRICT,
    FOREIGN KEY (isbn)         REFERENCES EDICION(isbn)           ON DELETE RESTRICT
);

CREATE TABLE TRATA_DE (
    isbn    VARCHAR(20) NOT NULL,
    id_tema INT         NOT NULL,
    PRIMARY KEY (isbn, id_tema),
    FOREIGN KEY (isbn)    REFERENCES EDICION(isbn) ON DELETE CASCADE,
    FOREIGN KEY (id_tema) REFERENCES TEMA(id_tema) ON DELETE RESTRICT
);

CREATE TABLE TIENE_PALABRA (
    isbn       VARCHAR(20) NOT NULL,
    id_palabra INT         NOT NULL,
    PRIMARY KEY (isbn, id_palabra),
    FOREIGN KEY (isbn)       REFERENCES EDICION(isbn)             ON DELETE CASCADE,
    FOREIGN KEY (id_palabra) REFERENCES PALABRA_CLAVE(id_palabra) ON DELETE RESTRICT
);

CREATE TABLE FORMAN (
    id_libro        INT NOT NULL,
    id_bibliografia INT NOT NULL,
    PRIMARY KEY (id_libro, id_bibliografia),
    FOREIGN KEY (id_libro)        REFERENCES LIBRO(id_libro)               ON DELETE RESTRICT,
    FOREIGN KEY (id_bibliografia) REFERENCES BIBLIOGRAFIA(id_bibliografia) ON DELETE CASCADE
);

CREATE TABLE DICTADA (
    cod_materia INT NOT NULL,
    num_lector  INT NOT NULL,
    PRIMARY KEY (cod_materia, num_lector),
    FOREIGN KEY (cod_materia) REFERENCES MATERIA(cod_materia) ON DELETE RESTRICT,
    FOREIGN KEY (num_lector)  REFERENCES DOCENTE(num_lector)  ON DELETE RESTRICT
);

CREATE TABLE RECOMENDADO_POR (
    id_libro    INT NOT NULL,
    num_lector  INT NOT NULL,
    cod_materia INT NOT NULL,
    PRIMARY KEY (id_libro, num_lector, cod_materia),
    FOREIGN KEY (id_libro)                REFERENCES LIBRO(id_libro)                   ON DELETE RESTRICT,
    FOREIGN KEY (cod_materia, num_lector) REFERENCES DICTADA(cod_materia, num_lector)  ON DELETE RESTRICT
);

-- Registro histórico. Se puebla SOLO cuando se devuelve un préstamo.
-- fecha_final    = fecha_fin original del PRESTAMO (límite pactado)
-- fecha_devolucion = fecha real en que se devolvió
CREATE TABLE PRESTADO_A (
    cod_ejemplar     INT  NOT NULL,
    num_lector       INT  NOT NULL,
    fecha_inicio     DATE NOT NULL,
    fecha_devolucion DATE NOT NULL,  -- siempre se conoce al insertar (devolución real)
    fecha_final      DATE NOT NULL,  -- límite original del préstamo
    PRIMARY KEY (cod_ejemplar, num_lector, fecha_inicio),
    FOREIGN KEY (cod_ejemplar) REFERENCES EJEMPLAR(cod_ejemplar) ON DELETE RESTRICT,
    FOREIGN KEY (num_lector)   REFERENCES LECTOR(num_lector)     ON DELETE RESTRICT
);



-----------------------------------------------------------------------------------------
-- Web app
-----------------------------------------------------------------------------------------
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