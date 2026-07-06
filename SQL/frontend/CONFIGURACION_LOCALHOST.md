# Configuración para Localhost con Docker Compose

## Resumen Rápido

Tu aplicación UniArchive está configurada para correr en **localhost** con estos servicios:

```
┌─────────────────────────────────────────────────────┐
│  FRONTEND (Next.js)                                 │
│  http://localhost:3000                              │
└────────────┬──────────────────────────────────────┘
             │ fetch() a http://localhost:5000/api
             ▼
┌─────────────────────────────────────────────────────┐
│  BACKEND (Tu API)                                   │
│  http://localhost:5000/api                          │
└────────────┬──────────────────────────────────────┘
             │ queries
             ▼
┌─────────────────────────────────────────────────────┐
│  BASE DE DATOS (PostgreSQL)                         │
│  localhost:5432                                     │
│  User: uniarchive_user                              │
│  Pass: uniarchive_password_123                      │
│  DB: uniarchive_db                                  │
└─────────────────────────────────────────────────────┘
```

## Archivos Creados

| Archivo | Propósito |
|---------|-----------|
| `.env.local` | Variables de entorno del frontend |
| `Dockerfile` | Para construir la imagen del frontend |
| `docker-compose.yaml` | Orquesta todos los servicios |
| `.dockerignore` | Optimiza la imagen Docker |
| `DOCKER_SETUP.md` | Guía completa de instalación |
| `BACKEND_DOCKERFILE_EXAMPLE.md` | Ejemplos de Dockerfile para diferentes backend |

## Estructura de Tu Proyecto (después de completar)

```
proyecto-root/
├── tu-backend/                    # Tu proyecto backend
│   ├── Dockerfile                 # CREA ESTO en tu backend
│   ├── package.json (o requirements.txt)
│   ├── src/
│   └── ...
│
└── frontend/                      # Este proyecto ✅ LISTO
    ├── Dockerfile                 # ✅ Creado
    ├── docker-compose.yaml        # ✅ Creado
    ├── .env.local                 # ✅ Creado
    ├── app/
    ├── components/
    ├── public/
    └── ...
```

## Paso a Paso para Levantarlo

### 1️⃣ Prepara tu Backend

```bash
cd tu-backend

# Copia el Dockerfile (elige el que corresponda a tu tech stack)
# De: ../frontend/BACKEND_DOCKERFILE_EXAMPLE.md
# A: ./Dockerfile

# Asegúrate de que tu backend pueda recibir estas env vars:
# - DATABASE_URL
# - JWT_SECRET
# - PORT (5000)
# - CORS_ORIGIN (http://localhost:3000)
```

### 2️⃣ Levanta Todo con Docker Compose

```bash
cd frontend  # Carpeta de este proyecto

# Construir e iniciar
docker-compose up --build

# O en segundo plano
docker-compose up -d --build
```

### 3️⃣ Espera a que inicie

- PostgreSQL: ~10 segundos
- Backend: ~15 segundos (depende de tus migrations)
- Frontend: ~20 segundos

Verifica con:
```bash
docker-compose ps
```

Deberías ver:
```
NAME                   STATUS
uniarchive_db          Up (healthy)
uniarchive_backend     Up
uniarchive_frontend    Up
```

### 4️⃣ Accede a la App

- Frontend: http://localhost:3000
- Backend: http://localhost:5000
- Base de datos: localhost:5432

### 5️⃣ Ver Logs (para debuggear)

```bash
# Todos
docker-compose logs -f

# Específico
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f db
```

## Qué va en docker-compose.yaml

Tu backend necesita estas variables:

```yaml
services:
  backend:
    environment:
      DATABASE_URL: postgresql://uniarchive_user:uniarchive_password_123@db:5432/uniarchive_db
      JWT_SECRET: cambiar_en_produccion_por_algo_seguro
      PORT: 5000
      CORS_ORIGIN: http://localhost:3000
      NODE_ENV: development
```

El frontend ya está configurado con:

```yaml
services:
  frontend:
    environment:
      NEXT_PUBLIC_API_URL: http://localhost:5000
```

## Endpoints que el Backend Debe Implementar

```
POST   /api/auth/login           (todos)
POST   /api/auth/register        (todos)

GET    /api/books                (lector+)
GET    /api/books/:id            (lector+)
GET    /api/books?search=...     (lector+)

GET    /api/loans                (lector+)
POST   /api/loans                (lector+)
PUT    /api/loans/:id/devolver   (lector+)
GET    /api/loans/vencidos       (bibliotecario+)

GET    /api/admin/stats          (admin)
GET    /api/admin/logs           (admin)
GET    /api/admin/credentials    (admin)
```

Todos con header:
```
Authorization: Bearer <jwt_token>
```

## Comandos Útiles

```bash
# Ver estado de contenedores
docker-compose ps

# Ver logs en tiempo real
docker-compose logs -f

# Detener todo
docker-compose down

# Eliminar base de datos (para resetear)
docker-compose down -v

# Reiniciar un servicio
docker-compose restart backend

# Ejecutar comando en un contenedor
docker-compose exec backend npm run migrate

# Entrar en la shell del contenedor
docker-compose exec frontend bash
```

## Troubleshooting

| Problema | Solución |
|----------|----------|
| "Cannot connect to backend" | Verifica que backend está en puerto 5000. Ver: `docker-compose logs backend` |
| "Port already in use" | Cambia puertos en `docker-compose.yaml` |
| "Database connection refused" | Espera más tiempo al iniciar (PostgreSQL tarda ~10s) |
| "Hot reload no funciona" | Reinicia: `docker-compose restart frontend` |
| "Cambios en frontend no se ven" | Limpia cache: `docker system prune` |

## Siguiente Paso

1. Crea el `Dockerfile` en tu backend (usa `BACKEND_DOCKERFILE_EXAMPLE.md`)
2. Asegúrate que tu backend implementa los endpoints requeridos
3. Ejecuta: `docker-compose up --build`
4. Abre: http://localhost:3000
5. ¡Listo! 🚀

Para más detalles, lee: `DOCKER_SETUP.md`
