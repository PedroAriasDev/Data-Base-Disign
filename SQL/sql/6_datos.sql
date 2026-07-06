-- ================================================================
-- 06_datos_prueba.sql
-- Generación masiva de datos de prueba — Biblioteca Universitaria
-- ================================================================
-- Genera exactamente:
--   500 autores          1000 libros          3000 ediciones
--   ~45000 capítulos     250 temas            1000 palabras clave
--   500 materias         800 bibliografías    2000 lectores
--   250 docentes         1250 alumnos         500 egresados
--   5000 ejemplares      100 préstamos activos 5000 préstamos históricos
--   1 ADMINISTRADOR      1 BIBLIOTECARIO
-- ================================================================

-- ────────────────────────────────────────────────────────────────
-- 0. LIMPIEZA COMPLETA Y RESET DE SECUENCIAS
-- ────────────────────────────────────────────────────────────────
TRUNCATE TABLE AUTOR, LIBRO, LECTOR, TEMA, PALABRA_CLAVE, MATERIA, INDICE, PRESTAMO
RESTART IDENTITY CASCADE;


-- ────────────────────────────────────────────────────────────────
-- 1. AUTORES (500)
-- ────────────────────────────────────────────────────────────────
INSERT INTO AUTOR (nombre, apellido, nombre_de_fantasia, fecha_nacimiento, biografia)
SELECT
    (ARRAY['María','Ana','Lucía','Sofía','Valentina','Camila','Isabella','Martina',
           'Daniela','Paula','Juan','Carlos','Luis','Miguel','Diego','Alejandro',
           'Andrés','Sebastián','Mateo','Gabriel','Laura','Sara','Elena','Patricia',
           'Claudia','Marta','Rosa','Teresa','Gloria','Pilar'])[1 + ((i-1) % 30)],
    (ARRAY['García','Martínez','López','Sánchez','González','Fernández','Ramírez',
           'Torres','Flores','Rivera','Morales','Vargas','Castro','Jiménez','Romero',
           'Álvarez','Díaz','Reyes','Ortiz','Gutiérrez','Mendoza','Herrera','Vega',
           'Ríos','Molina','Pereyra','Ramos','Cruz','Medina','Suárez','Ruiz',
           'Delgado','Navarro','Ibáñez','Serrano','Blanco','Domínguez','Muñoz',
           'Núñez','Aguilar'])[1 + ((i + 7) % 40)],
    CASE WHEN i % 4 = 0 THEN 'Pseudónimo_' || i ELSE NULL END,
    '1940-01-01'::DATE + ((i * 53) % 18000),
    'Autor nro ' || i || '. Especialista en su área de investigación y docencia.'
FROM generate_series(1, 500) AS gs(i);


-- ────────────────────────────────────────────────────────────────
-- 2. LIBROS (1000)
--    Títulos: 20 prefijos × 50 áreas = 1000 combinaciones únicas
-- ────────────────────────────────────────────────────────────────
INSERT INTO LIBRO (titulo, editorial, idioma)
SELECT
    (ARRAY['Introducción a','Fundamentos de','Manual de','Principios de','Teoría de',
           'Historia de','El arte de','Guía práctica de','Análisis de','Estudios sobre',
           'Perspectivas en','Avances en','Conceptos de','Aplicaciones de','Metodología de',
           'Tratado de','Compendio de','Elementos de','Curso de','Tópicos en'])[1 + ((i-1) % 20)]
    || ' ' ||
    (ARRAY['la programación','los algoritmos','las estructuras de datos',
           'la inteligencia artificial','el aprendizaje automático','las bases de datos',
           'las redes neuronales','la física cuántica','la biología molecular',
           'la química orgánica','la economía','la historia universal','la filosofía',
           'la sociología','la psicología','la literatura','la matemática discreta',
           'el cálculo','el álgebra lineal','la estadística','la termodinámica',
           'la mecánica clásica','la electrónica','las telecomunicaciones',
           'la seguridad informática','la computación distribuida',
           'la arquitectura de sistemas','la ingeniería del software',
           'el diseño de sistemas','la lógica matemática','la teoría de conjuntos',
           'el análisis numérico','la optimización','la teoría de grafos',
           'la criptografía','la bioinformática','la robótica','la visión artificial',
           'el procesamiento del lenguaje natural','la realidad virtual',
           'la computación cuántica','la antropología','la geología','la astronomía',
           'la ecología','la genética','la neurociencia','la física nuclear',
           'la óptica','la acústica'])[1 + ((i-1) / 20)],
    (ARRAY['Sudamericana','Addison-Wesley','MIT Press','Oxford University Press',
           'Cambridge University Press','Springer','Pearson','McGraw-Hill',
           'Wiley','Prentice Hall','O''Reilly','Manning','Packt',
           'No Starch Press','Eudeba'])[1 + ((i-1) % 15)],
    (ARRAY['Español','Inglés','Portugués','Francés','Alemán'])[1 + ((i-1) % 5)]
FROM generate_series(1, 1000) AS gs(i);


-- ────────────────────────────────────────────────────────────────
-- 3. ESCRIBIO (1-3 autores por libro)
--    Primario: todos los libros | Secundario: ~33% | Terciario: ~14%
-- ────────────────────────────────────────────────────────────────
-- Autor principal (1 por libro, cubre todos los 500 autores)
INSERT INTO ESCRIBIO (id_libro, id_autor)
SELECT i, 1 + ((i - 1) % 500)
FROM generate_series(1, 1000) AS gs(i);

-- Segundo autor (~33% de los libros)
INSERT INTO ESCRIBIO (id_libro, id_autor)
SELECT i, 1 + ((i * 3 + 17) % 500)
FROM generate_series(1, 1000) AS gs(i)
WHERE i % 3 = 0
ON CONFLICT DO NOTHING;

-- Tercer autor (~14% de los libros)
INSERT INTO ESCRIBIO (id_libro, id_autor)
SELECT i, 1 + ((i * 7 + 41) % 500)
FROM generate_series(1, 1000) AS gs(i)
WHERE i % 7 = 0
ON CONFLICT DO NOTHING;


-- ────────────────────────────────────────────────────────────────
-- 4. INDICE + EDICION (exactamente 3000 de cada uno)
--    Distribución: 200 libros × cada tamaño (1..5 ediciones)
--    lib % 5 = 0 → 1 ed | = 1 → 2 | = 2 → 3 | = 3 → 4 | = 4 → 5
-- ────────────────────────────────────────────────────────────────
DO $$
DECLARE
    v_cod_indice INT;
    v_num_eds    INT;
    v_isbn       VARCHAR(20);
BEGIN
    FOR lib_id IN 1..1000 LOOP
        v_num_eds := 1 + (lib_id % 5);
        FOR ed_num IN 1..v_num_eds LOOP
            INSERT INTO INDICE DEFAULT VALUES RETURNING cod_indice INTO v_cod_indice;
            v_isbn := '978-' || LPAD(lib_id::TEXT, 5, '0')
                              || '-' || LPAD(ed_num::TEXT, 3, '0')
                              || '-' || ((lib_id + ed_num) % 10);
            INSERT INTO EDICION (isbn, id_libro, fecha_publicacion, cod_indice)
            VALUES (
                v_isbn,
                lib_id,
                '1970-01-01'::DATE + ((lib_id * 53 + ed_num * 179) % 18000),
                v_cod_indice
            );
        END LOOP;
    END LOOP;
    RAISE NOTICE 'INDICE y EDICION: 3000 registros creados.';
END;
$$;


-- ────────────────────────────────────────────────────────────────
-- 5. CAPITULO (10-20 por edición ≈ 45000 en total)
--    Cantidad = 10 + (cod_indice % 11) → rango 10-20, determinístico
-- ────────────────────────────────────────────────────────────────
INSERT INTO CAPITULO (num_capitulo, nombre, pagina, descripcion, cod_indice)
SELECT
    gs.n,
    (ARRAY['Introducción','Marco teórico','Metodología','Desarrollo','Análisis',
           'Resultados','Discusión','Conclusiones','Bibliografía','Apéndice',
           'Fundamentos','Implementación','Evaluación','Optimización',
           'Casos de estudio'])[1 + ((i.cod_indice + gs.n) % 15)],
    gs.n * 20 - 19,
    'Contenido del capítulo ' || gs.n || ' (índice ' || i.cod_indice || ').',
    i.cod_indice
FROM INDICE i
CROSS JOIN LATERAL generate_series(1, 10 + (i.cod_indice % 11)) AS gs(n);


-- ────────────────────────────────────────────────────────────────
-- 6. TEMA (250)
-- ────────────────────────────────────────────────────────────────
INSERT INTO TEMA (descripcion_tema)
SELECT
    (ARRAY['Programación','Algoritmos','Datos','Inteligencia Artificial','Redes',
           'Sistemas','Matemáticas','Física','Química','Biología',
           'Economía','Historia','Filosofía','Literatura','Sociología',
           'Psicología','Derecho','Medicina','Ingeniería','Arte',
           'Astronomía','Ecología','Genética','Neurociencia','Computación'])[1 + ((i-1) % 25)]
    || ' — Subtema ' || i
FROM generate_series(1, 250) AS gs(i);

-- Cada edición tiene al menos 1 tema (cobertura garantizada) + hasta 3 más
INSERT INTO TRATA_DE (isbn, id_tema)
SELECT isbn, 1 + abs(hashtext(isbn)) % 250 FROM EDICION
ON CONFLICT DO NOTHING;

INSERT INTO TRATA_DE (isbn, id_tema)
SELECT DISTINCT isbn, id_tema FROM (
    SELECT e.isbn, 1 + abs(hashtext(e.isbn || gs.n::TEXT)) % 250 AS id_tema
    FROM EDICION e CROSS JOIN generate_series(2, 4) AS gs(n)
) t
ON CONFLICT DO NOTHING;


-- ────────────────────────────────────────────────────────────────
-- 7. PALABRA_CLAVE (1000)
-- ────────────────────────────────────────────────────────────────
INSERT INTO PALABRA_CLAVE (palabra)
SELECT
    (ARRAY['algoritmo','dato','función','clase','objeto','método','interfaz','módulo',
           'sistema','red','nodo','árbol','grafo','lista','pila','cola','hash',
           'índice','clave','valor','tipo','variable','patrón','diseño','análisis',
           'modelo','proceso','flujo','ciclo','estructura'])[1 + ((i-1) % 30)]
    || '_' || i
FROM generate_series(1, 1000) AS gs(i);

-- Cada edición tiene al menos 1 palabra clave + hasta 5 más
INSERT INTO TIENE_PALABRA (isbn, id_palabra)
SELECT isbn, 1 + abs(hashtext('kw' || isbn)) % 1000 FROM EDICION
ON CONFLICT DO NOTHING;

INSERT INTO TIENE_PALABRA (isbn, id_palabra)
SELECT DISTINCT isbn, id_palabra FROM (
    SELECT e.isbn, 1 + abs(hashtext('kw' || e.isbn || gs.n::TEXT)) % 1000 AS id_palabra
    FROM EDICION e CROSS JOIN generate_series(2, 6) AS gs(n)
) t
ON CONFLICT DO NOTHING;


-- ────────────────────────────────────────────────────────────────
-- 8. MATERIA (500)
-- ────────────────────────────────────────────────────────────────
INSERT INTO MATERIA (nombre)
SELECT
    (ARRAY['Álgebra','Cálculo','Física','Química','Biología','Historia','Geografía',
           'Literatura','Filosofía','Economía','Derecho','Informática','Electrónica',
           'Mecánica','Estadística','Matemáticas','Sociología','Psicología',
           'Ingeniería','Arquitectura'])[1 + ((i-1) % 20)]
    || ' '
    || (ARRAY['I','II','III','IV','V','General','Avanzada','Aplicada','Teórica',
              'Computacional','Experimental','Digital','Analítica','Moderna','Clásica',
              'Industrial','Molecular','Cuántica','Discreta','Probabilística'])[1 + ((i-1) % 20)]
    || ' (' || i || ')'
FROM generate_series(1, 500) AS gs(i);


-- ────────────────────────────────────────────────────────────────
-- 9. BIBLIOGRAFIA
--    60% materias (cod % 5 IN 1,2,3) → obligatoria + optativa (2 biblios)
--    40% materias (cod % 5 IN 0,4)   → solo obligatoria (1 biblio)
--    Total: 300×2 + 200×1 = 800 bibliografías
-- ────────────────────────────────────────────────────────────────
-- Bibliografía obligatoria para TODAS las 500 materias (IDs 1–500)
INSERT INTO BIBLIOGRAFIA (cod_materia)
SELECT cod_materia FROM MATERIA ORDER BY cod_materia;

-- Bibliografía optativa solo para el 60% (IDs 501–800)
INSERT INTO BIBLIOGRAFIA (cod_materia)
SELECT cod_materia FROM MATERIA WHERE cod_materia % 5 IN (1, 2, 3) ORDER BY cod_materia;

INSERT INTO BIBLIOGRAFIA_OBLIGATORIA (id_bibliografia)
SELECT id_bibliografia FROM BIBLIOGRAFIA ORDER BY id_bibliografia LIMIT 500;

INSERT INTO BIBLIOGRAFIA_OPTATIVA (id_bibliografia)
SELECT id_bibliografia FROM BIBLIOGRAFIA WHERE id_bibliografia > 500;

-- Cada bibliografía tiene al menos 1 libro asignado (cobertura) + hasta 4 más
INSERT INTO FORMAN (id_libro, id_bibliografia)
SELECT 1 + ((id_bibliografia - 1) % 1000), id_bibliografia
FROM BIBLIOGRAFIA
ON CONFLICT DO NOTHING;

INSERT INTO FORMAN (id_libro, id_bibliografia)
SELECT DISTINCT 1 + abs(hashtext(b.id_bibliografia::TEXT || gs.n::TEXT)) % 1000,
                b.id_bibliografia
FROM BIBLIOGRAFIA b CROSS JOIN generate_series(2, 5) AS gs(n)
ON CONFLICT DO NOTHING;


-- ────────────────────────────────────────────────────────────────
-- 10. LECTORES (2000)
--    CUIL único por lector: 'XX-1XXXXXXX-Y'
-- ────────────────────────────────────────────────────────────────
INSERT INTO LECTOR (nombre, apellido, CUIL, telefono, email, contrasena)
SELECT
    (ARRAY['María','Ana','Lucía','Sofía','Valentina','Camila','Isabella','Martina',
           'Daniela','Paula','Juan','Carlos','Luis','Miguel','Diego','Alejandro',
           'Andrés','Sebastián','Mateo','Gabriel','Laura','Sara','Elena','Patricia',
           'Claudia','Marta','Rosa','Teresa','Gloria','Pilar'])[1 + ((i-1) % 30)],
    (ARRAY['García','Martínez','López','Sánchez','González','Fernández','Ramírez',
           'Torres','Flores','Rivera','Morales','Vargas','Castro','Jiménez','Romero',
           'Álvarez','Díaz','Reyes','Ortiz','Gutiérrez','Mendoza','Herrera','Vega',
           'Ríos','Molina','Pereyra','Ramos','Cruz','Medina','Suárez','Ruiz',
           'Delgado','Navarro','Ibáñez','Serrano','Blanco','Domínguez','Muñoz',
           'Núñez','Aguilar'])[1 + ((i + 11) % 40)],
    CASE WHEN i % 2 = 0 THEN '27' ELSE '20' END
        || '-' || LPAD((10000000 + i)::TEXT, 8, '0')
        || '-' || ((i * 3 + 1) % 9 + 1),
    '223' || LPAD(((i * 7919) % 9000000 + 1000000)::TEXT, 7, '0'),
    'lector' || i || '@biblioteca.edu.ar',
    'Pass' || i || '!'
FROM generate_series(1, 2000) AS gs(i);

-- Subtipos: IDs 1-250 = Docentes | 251-1500 = Alumnos | 1501-2000 = Egresados
INSERT INTO DOCENTE (num_lector)
SELECT num_lector FROM LECTOR ORDER BY num_lector LIMIT 250;

INSERT INTO ALUMNO (num_lector, libreta_universitaria)
SELECT num_lector, 'LU-' || LPAD(num_lector::TEXT, 6, '0')
FROM LECTOR ORDER BY num_lector OFFSET 250 LIMIT 1250;

INSERT INTO EGRESADO (num_lector, fecha_egreso)
SELECT num_lector, '2010-01-01'::DATE + ((num_lector * 47) % 5000)
FROM LECTOR ORDER BY num_lector OFFSET 1500 LIMIT 500;


-- ────────────────────────────────────────────────────────────────
-- 11. DICTADA
--    Garantiza que cada materia tenga al menos 1 docente (primera INSERT)
--    Luego agrega asignaciones adicionales (segunda INSERT)
-- ────────────────────────────────────────────────────────────────
-- Cobertura completa: cada materia recibe 1 docente cíclicamente
INSERT INTO DICTADA (cod_materia, num_lector)
SELECT cod_materia, 1 + ((cod_materia - 1) % 250)
FROM MATERIA
ON CONFLICT DO NOTHING;

-- Asignaciones adicionales (~2 más por docente)
INSERT INTO DICTADA (cod_materia, num_lector)
SELECT DISTINCT 1 + abs(hashtext(d.num_lector::TEXT || gs.n::TEXT)) % 500,
                d.num_lector
FROM DOCENTE d CROSS JOIN generate_series(1, 2) AS gs(n)
ON CONFLICT DO NOTHING;


-- ────────────────────────────────────────────────────────────────
-- 12. RECOMENDADO_POR
--    Deriva de DICTADA, garantizando FK válida
-- ────────────────────────────────────────────────────────────────
INSERT INTO RECOMENDADO_POR (id_libro, num_lector, cod_materia)
SELECT DISTINCT
    1 + abs(hashtext(dic.num_lector::TEXT || dic.cod_materia::TEXT || gs.n::TEXT)) % 1000,
    dic.num_lector,
    dic.cod_materia
FROM DICTADA dic CROSS JOIN generate_series(1, 2) AS gs(n)
ON CONFLICT DO NOTHING;


-- ────────────────────────────────────────────────────────────────
-- 13. EJEMPLAR + TIENE (exactamente 5000)
--
--    Paso 1: 1 ejemplar por edición (~3000 ejemplares)
--    Paso 2: distribuir los 2000 restantes en ediciones aleatorias,
--            reutilizando la misma estantería (mismo isbn → misma estantería)
-- ────────────────────────────────────────────────────────────────
DO $$
DECLARE
    v_ed           RECORD;
    v_edition_cnt  INT;
    v_extras       INT;
    v_estanteria   INT;
    v_cod          INT;
BEGIN
    SELECT COUNT(*) INTO v_edition_cnt FROM EDICION;
    v_extras := GREATEST(0, 5000 - v_edition_cnt);

    -- Paso 1: 1 ejemplar por cada edición
    FOR v_ed IN SELECT isbn, id_libro FROM EDICION ORDER BY isbn LOOP
        v_estanteria := 1 + abs(hashtext(v_ed.isbn)) % 100;
        INSERT INTO EJEMPLAR (id_prestamo) VALUES (NULL) RETURNING cod_ejemplar INTO v_cod;
        INSERT INTO TIENE (cod_ejemplar, id_libro, isbn, num_estanteria)
        VALUES (v_cod, v_ed.id_libro, v_ed.isbn, v_estanteria);
    END LOOP;

    -- Paso 2: agregar ejemplares extras en ediciones aleatorias (misma estantería)
    FOR v_ed IN
        SELECT t.isbn, t.id_libro, t.num_estanteria
        FROM TIENE t
        ORDER BY random()
        LIMIT v_extras
    LOOP
        INSERT INTO EJEMPLAR (id_prestamo) VALUES (NULL) RETURNING cod_ejemplar INTO v_cod;
        INSERT INTO TIENE (cod_ejemplar, id_libro, isbn, num_estanteria)
        VALUES (v_cod, v_ed.id_libro, v_ed.isbn, v_ed.num_estanteria);
    END LOOP;

    RAISE NOTICE 'EJEMPLAR + TIENE: % registros creados.', (SELECT COUNT(*) FROM EJEMPLAR);
END;
$$;


-- ────────────────────────────────────────────────────────────────
-- 14. PRESTAMO (100 activos) + LECTOR_PRESTAMO_TIENE
--
--    Primeros 20: vencidos (para poder probar fn_prestamos_vencidos)
--    Restantes 80: activos recientes
--    Solo usa ejemplares de ediciones con 2+ copias (trigger R3)
-- ────────────────────────────────────────────────────────────────
DO $$
DECLARE
    v_lector    INT;
    v_prestamo  INT;
    v_duracion  INT;
    v_inicio    DATE;
    v_fin       DATE;
    v_num_ej    INT;
    v_count_ej  INT;
    ej          RECORD;
BEGIN
    FOR i IN 1..100 LOOP
        -- Distribuir lectores de forma uniforme entre los 2000
        v_lector := 1 + ((i * 19 + 3) % 2000);

        -- Duración según tipo de lector
        IF EXISTS (SELECT 1 FROM DOCENTE WHERE num_lector = v_lector) THEN
            v_duracion := 14;
        ELSE
            v_duracion := 7;
        END IF;

        -- Fecha de inicio: primeros 20 vencidos, resto activos
        IF i <= 20 THEN
            v_inicio := CURRENT_DATE - v_duracion - (i % 5 + 1);
        ELSE
            v_inicio := CURRENT_DATE - (i % 4);
        END IF;
        v_fin := v_inicio + v_duracion;

        INSERT INTO PRESTAMO (fecha_inicio, fecha_fin)
        VALUES (v_inicio, v_fin)
        RETURNING id_prestamo INTO v_prestamo;

        INSERT INTO LECTOR_PRESTAMO_TIENE (num_lector, id_prestamo)
        VALUES (v_lector, v_prestamo);

        -- Asignar 1 o 2 ejemplares disponibles de ediciones con múltiples copias
        v_num_ej   := 1 + (i % 2);   -- alterna entre 1 y 2 ejemplares
        v_count_ej := 0;

        FOR ej IN (
            SELECT DISTINCT ON (t.isbn) e.cod_ejemplar
            FROM EJEMPLAR e
            JOIN TIENE t ON t.cod_ejemplar = e.cod_ejemplar
            WHERE e.id_prestamo IS NULL
              AND t.isbn IN (SELECT isbn FROM TIENE GROUP BY isbn HAVING COUNT(*) >= 2)
            ORDER BY t.isbn, e.cod_ejemplar
            LIMIT 2
        ) LOOP
            EXIT WHEN v_count_ej >= v_num_ej;
            BEGIN
                UPDATE EJEMPLAR SET id_prestamo = v_prestamo WHERE cod_ejemplar = ej.cod_ejemplar;
                v_count_ej := v_count_ej + 1;
            EXCEPTION WHEN OTHERS THEN
                -- Trigger bloqueó (R2/R3/R5): continúa con el siguiente
            END;
        END LOOP;
    END LOOP;

    RAISE NOTICE 'PRESTAMO: 100 préstamos activos (20 vencidos, 80 activos).';
END;
$$;


-- ────────────────────────────────────────────────────────────────
-- 15. PRESTADO_A (5000 registros históricos)
--
--    Representa préstamos ya devueltos (2022-01-01 al 2024-11-28).
--    cod_ejemplar: 1-5000 | num_lector: 1-2000
--    fecha_devolucion siempre es posterior a fecha_inicio
--    fecha_final = inicio + 14 días si docente (ID ≤ 250), sino + 7
-- ────────────────────────────────────────────────────────────────
INSERT INTO PRESTADO_A (cod_ejemplar, num_lector, fecha_inicio, fecha_devolucion, fecha_final)
SELECT
    1 + abs(hashtext('ej' || gs.n::TEXT)) % 5000,
    1 + abs(hashtext('lc' || gs.n::TEXT)) % 2000,
    '2022-01-01'::DATE + (abs(hashtext('fi' || gs.n::TEXT)) % 700),
    '2022-01-01'::DATE + (abs(hashtext('fi' || gs.n::TEXT)) % 700)
        + (abs(hashtext('rv' || gs.n::TEXT)) % 14 + 1),
    '2022-01-01'::DATE + (abs(hashtext('fi' || gs.n::TEXT)) % 700)
        + CASE WHEN (1 + abs(hashtext('lc' || gs.n::TEXT)) % 2000) <= 250 THEN 14 ELSE 7 END
FROM generate_series(1, 5000) AS gs(n)
ON CONFLICT DO NOTHING;

--------------------------------------------------------
-- Web app
--------------------------------------------------------

-- Credenciales iniciales (CAMBIAR en producción desde el panel admin)
INSERT INTO ADMINISTRADOR (id, usuario, contrasena)
VALUES (1, 'admin', crypt('CambiarEsta123!', gen_salt('bf')))
ON CONFLICT (id) DO NOTHING;

INSERT INTO BIBLIOTECARIO (id, usuario, contrasena)
VALUES (1, 'bibliotecario', crypt('CambiarEsta456!', gen_salt('bf')))
ON CONFLICT (id) DO NOTHING;


-- ────────────────────────────────────────────────────────────────
-- RESUMEN FINAL
-- ────────────────────────────────────────────────────────────────
DO $$
BEGIN
    RAISE NOTICE '=== CARGA COMPLETADA ===';
    RAISE NOTICE 'AUTOR:                   %', (SELECT COUNT(*) FROM AUTOR);
    RAISE NOTICE 'LIBRO:                   %', (SELECT COUNT(*) FROM LIBRO);
    RAISE NOTICE 'EDICION:                 %', (SELECT COUNT(*) FROM EDICION);
    RAISE NOTICE 'CAPITULO:                %', (SELECT COUNT(*) FROM CAPITULO);
    RAISE NOTICE 'TEMA:                    %', (SELECT COUNT(*) FROM TEMA);
    RAISE NOTICE 'TRATA_DE:                %', (SELECT COUNT(*) FROM TRATA_DE);
    RAISE NOTICE 'PALABRA_CLAVE:           %', (SELECT COUNT(*) FROM PALABRA_CLAVE);
    RAISE NOTICE 'TIENE_PALABRA:           %', (SELECT COUNT(*) FROM TIENE_PALABRA);
    RAISE NOTICE 'MATERIA:                 %', (SELECT COUNT(*) FROM MATERIA);
    RAISE NOTICE 'BIBLIOGRAFIA:            %', (SELECT COUNT(*) FROM BIBLIOGRAFIA);
    RAISE NOTICE 'LECTOR:                  %', (SELECT COUNT(*) FROM LECTOR);
    RAISE NOTICE '  Docentes:              %', (SELECT COUNT(*) FROM DOCENTE);
    RAISE NOTICE '  Alumnos:               %', (SELECT COUNT(*) FROM ALUMNO);
    RAISE NOTICE '  Egresados:             %', (SELECT COUNT(*) FROM EGRESADO);
    RAISE NOTICE 'EJEMPLAR:                %', (SELECT COUNT(*) FROM EJEMPLAR);
    RAISE NOTICE 'PRESTAMO (activos):      %', (SELECT COUNT(*) FROM PRESTAMO);
    RAISE NOTICE '  Vencidos:              %', (SELECT COUNT(*) FROM PRESTAMO WHERE fecha_fin < CURRENT_DATE);
    RAISE NOTICE 'PRESTADO_A (historico):  %', (SELECT COUNT(*) FROM PRESTADO_A);
    RAISE NOTICE 'ADMINISTRADOR:           %', (SELECT COUNT(*) FROM ADMINISTRADOR);
    RAISE NOTICE 'BIBLIOTECARIO:           %', (SELECT COUNT(*) FROM BIBLIOTECARIO);    
END;
$$;