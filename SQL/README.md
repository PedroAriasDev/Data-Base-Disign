# UniArchive — Biblioteca Universitaria

Trabajo Práctico de Base de Datos — Ingeniería en Informática, UNMdP.
Sistema de gestión de biblioteca universitaria con tres roles: lector (alumno/docente/egresado), bibliotecario y administrador.

---

## Stack tecnológico

| Capa | Tecnología |
|---|---|
| **Base de datos** | PostgreSQL 16 — modelo relacional en FNBC, triggers, stored procedures, vistas, índices y control de transacciones |
| **Backend** | Node.js 20 + Express + TypeScript — API REST con autenticación JWT, autorización por roles y logging de auditoría |
| **Frontend** | Next.js (React) + Tailwind CSS + shadcn/ui — Client-Side Rendering, generado con v0 |

---

## Cómo iniciar el proyecto

**Requisitos:** Docker y Docker Compose instalados.

```bash
# 1. Clonar el repositorio
git clone <url-del-repo>
cd <nombre-del-repo>

# 2. Configurar las variables de entorno del backend
cp backend/.env.example backend/.env
# Editar backend/.env con JWT_SECRET y credenciales deseadas

# 3. Construir y levantar los tres contenedores
docker compose up --build
```

Una vez levantado:
- **Frontend** → `http://localhost:3000`
- **API** → `http://localhost:4000/api/salud`
- **PostgreSQL** → `localhost:5432` (usuario: `uniarchive_user`, base: `uniarchive_db`)

Los scripts SQL se ejecutan automáticamente sobre la base al crear el volumen por primera vez, en orden numérico.

Para bajar los contenedores y conservar los datos: `docker compose down`.
Para borrar también los datos: `docker compose down -v`.

---

## Contenido de las carpetas

### `/sql`
Scripts DDL y de población de la base de datos. Deben ejecutarse en el orden numérico indicado en el nombre de cada archivo:

| Archivo | Contenido |
|---|---|
| `01_ddl.sql` | Creación de todas las tablas y relaciones |
| `02_indices.sql` | Índices para optimización de consultas frecuentes |
| `03_triggers.sql` | Restricciones adicionales del modelo implementadas como triggers |
| `04_vistas.sql` | Vistas para estado de ejemplares, préstamos vencidos y estadísticas |
| `05_funciones_sp.sql` | Stored procedures y funciones: registro de préstamos, devoluciones, notificaciones y estadísticas mensuales |
| `06_datos_prueba.sql` | Carga masiva de datos: 500 autores, 1000 libros, 2000 lectores, 5000 ejemplares y préstamos históricos |
| `07_seguridad_y_logs.sql` | Tablas de auditoría (`LOG_QUERY`), credenciales de administrador y bibliotecario |

### `/backend`
API REST en Node.js/TypeScript. Implementa la lógica de negocio, autenticación y autorización entre el frontend y la base de datos. 
No duplica reglas de negocio que ya resuelve la base — se apoya en los stored procedures y triggers del modelo.
Contiene su propio `README.md` con el detalle de cada endpoint.
