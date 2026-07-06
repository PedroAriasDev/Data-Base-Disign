# Biblioteca Universitaria — Backend (capa de lógica de negocio)

API REST en Node.js + TypeScript + PostgreSQL. Implementa los 3 roles del
sistema y se comunica con el frontend (hecho en v0) por HTTP, que a su vez
corre sobre una conexión TCP estándar (ver sección "Sobre HTTP/TCP" abajo).

## Instalación

```bash
npm install
cp .env.example .env     # completar DATABASE_URL, JWT_SECRET, SMTP
npm run dev               # desarrollo (recarga automática)
npm run build && npm start  # producción
```

Antes de levantar el servidor, ejecutar contra la base (en orden):
`01_ddl.sql` ... `06_datos_prueba.sql` (ya los tenés) y el nuevo
`07_seguridad_y_logs.sql` (agrega `ADMINISTRADOR`, `BIBLIOTECARIO`, `LOG_QUERY`,
y agrega `email`/`contrasena` a `LECTOR` si todavía no lo hiciste).

## Roles del sistema

| Rol | Cómo se autentica | Qué puede hacer |
|---|---|---|
| **Lector** (alumno/docente/egresado) | `email` + `contrasena` propios (se registran en la landing) | Consultar catálogo y disponibilidad |
| **Bibliotecario** | usuario/contraseña únicos, configurados por el admin | Catálogo + crear préstamos + devoluciones + préstamos vencidos + alta de libros |
| **Administrador** | usuario/contraseña únicos | Estadísticas mensuales + logs + cambiar las 4 credenciales (usuario/contraseña de bibliotecario y de sí mismo) |

El subrol de lector (alumno/docente/egresado) **no** cambia los permisos:
los tres tienen el mismo acceso de consulta. Se guarda en el JWT solo para
mostrarlo en la UI o para lógica futura.

## Endpoints

### Autenticación (públicos)
```
POST /api/auth/registro              { nombre, apellido, cuil, telefono, email, contrasena, rol, ...campos_segun_rol }
POST /api/auth/login/lector          { email, contrasena }
POST /api/auth/login/bibliotecario   { usuario, contrasena }
POST /api/auth/login/administrador   { usuario, contrasena }
```
Campos extra según `rol` en el registro:
- `rol: "alumno"` → requiere `libreta_universitaria`
- `rol: "docente"` → sin campos extra
- `rol: "egresado"` → requiere `fecha_egreso`

Todos los logins devuelven `{ token, usuario }`. El `token` (JWT) va en el
header `Authorization: Bearer <token>` en cada request siguiente.

### Catálogo (lector + bibliotecario)
```
GET  /api/libros?titulo=&autor=&tema=    -> listado con disponibilidad
GET  /api/libros/:id/estado              -> estado de cada ejemplar del libro
```

### Bibliotecario (exclusivo)
```
POST /api/libros                          { titulo, editorial, idioma, autores: [id,...] }
POST /api/prestamos                       { num_lector, cod_ejemplares: [id,...] }
POST /api/prestamos/:id/devolucion
GET  /api/prestamos/vencidos?fecha=YYYY-MM-DD   (fecha opcional)
```
Al crear un libro, el sistema calcula automáticamente qué lectores pidieron
todos los libros anteriores de algún autor del libro nuevo, y les manda un
email (de forma asíncrona, no bloquea la respuesta).

### Administrador (exclusivo)
```
GET  /api/admin/estadisticas?anio=2025&mes=5&criterio=autor   (criterio: titulo|autor|editorial|tema)
GET  /api/admin/logs/bibliotecario   -> log específico del bibliotecario
GET  /api/admin/logs/lectores        -> log general de lectores
GET  /api/admin/logs                 -> todo junto (incluye al propio admin)
PUT  /api/admin/credenciales/bibliotecario  { usuario, contrasena }
PUT  /api/admin/credenciales/administrador  { usuario, contrasena }
```

## Arquitectura

```
src/
  config/      conexión a Postgres + variables de entorno
  middleware/   auth (JWT), autorización por rol, logging, manejo de errores
  services/     lógica de negocio: cada función mapea 1:1 a una operación
                 de negocio y llama a las funciones/SP/vistas de Postgres
  routes/        capa HTTP: parsea el request, llama al servicio, devuelve JSON
  server.ts      arranque de Express
```

La lógica de negocio pesada (duración de préstamo, restricciones de
ejemplares, doble negación para notificaciones) **ya vive en la base** como
triggers, funciones y stored procedures. Esta capa no la duplica: solo
autentica, autoriza, llama al SP/función correcto, registra el log, y
devuelve la respuesta en JSON. Esto evita inconsistencias entre la app y la
base si en algún momento se accede a la BD desde otro cliente.

## Sobre HTTP/TCP

Esta API es REST sobre HTTP, que en Node corre sobre el módulo `http`
nativo, el cual abre un socket **TCP** en el puerto configurado. Es decir:
no hace falta programar un servidor de sockets TCP "a mano" — `app.listen()`
ya lo hace, y HTTP es el protocolo de aplicación que viaja sobre esa
conexión TCP. La conexión a PostgreSQL (vía `pg`) también es TCP por debajo,
con el protocolo binario de Postgres. Si necesitás explícitamente un socket
TCP crudo (por ejemplo para un canal de notificaciones en tiempo real
distinto del request/response HTTP), se puede agregar con el módulo `net`
de Node o con WebSockets — avisame si tu cátedra pide eso puntualmente y lo
agrego.

## Seguridad

- Las contraseñas de `LECTOR`, `BIBLIOTECARIO` y `ADMINISTRADOR` nunca se
  guardan en texto plano: se hashean con `pgcrypto` (`crypt`/`gen_salt('bf')`)
  directamente en la base (vía trigger para `LECTOR`, vía `UPDATE` con
  `crypt()` para las credenciales de admin/bibliotecario).
- El JWT expira según `JWT_EXPIRES_IN` (por defecto 8h).
- El log nunca persiste contraseñas (se reemplazan por `***` antes de
  guardar el resumen del body).
