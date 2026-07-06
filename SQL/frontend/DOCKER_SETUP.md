# Guía de Configuración con Docker Compose

Esta guía explica cómo levantar toda la aplicación UniArchive con Docker Compose.

## Estructura de Carpetas

```
proyecto-root/
├── tu-backend/              # Tu proyecto backend (Node.js, Python, etc)
│   ├── Dockerfile
│   ├── package.json
│   └── src/
│
├── frontend/               # Este proyecto (Next.js frontend)
│   ├── Dockerfile
│   ├── docker-compose.yaml
│   ├── .env.local
│   └── src/
```

## Requisitos

- Docker y Docker Compose instalados
- Puerto 3000 disponible (Frontend)
- Puerto 5000 disponible (Backend)
- Puerto 5432 disponible (PostgreSQL)

## Instrucciones de Uso

### 1. Preparar el Backend

Tu backend necesita un `Dockerfile`. Ejemplo mínimo para Node.js/Express:

```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package.json pnpm-lock.yaml ./
RUN npm install -g pnpm && pnpm install --frozen-lockfile

COPY . .

EXPOSE 5000

CMD ["pnpm", "start"]
```

### 2. Actualizar Rutas en docker-compose.yaml

En el archivo `docker-compose.yaml`, actualiza la ruta al backend:

```yaml
services:
  backend:
    build:
      context: ../tu-backend  # ← CAMBIAR a la ruta correcta
```

### 3. Levantar los Contenedores

```bash
# Desde la carpeta del frontend
docker-compose up --build

# O en segundo plano
docker-compose up -d --build
```

### 4. Acceder a la Aplicación

- **Frontend:** http://localhost:3000
- **Backend:** http://localhost:5000
- **Base de datos:** localhost:5432

### 5. Ver Logs

```bash
# Todos los servicios
docker-compose logs -f

# Solo un servicio
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f db
```

### 6. Detener los Contenedores

```bash
docker-compose down

# Incluindo volúmenes (elimina base de datos)
docker-compose down -v
```

## Variables de Entorno

### Frontend (.env.local)
```env
NEXT_PUBLIC_API_URL=http://localhost:5000
```

### Backend (docker-compose.yaml)
```yaml
environment:
  DATABASE_URL: postgresql://uniarchive_user:uniarchive_password_123@db:5432/uniarchive_db
  JWT_SECRET: tu_jwt_secret_muy_seguro_cambiar_en_produccion
  NODE_ENV: development
  PORT: 5000
  CORS_ORIGIN: http://localhost:3000
```

## Endpoints Disponibles

El frontend hace llamadas a estos endpoints en tu backend:

### Autenticación
- `POST /api/auth/login` - Login
- `POST /api/auth/register` - Registro

### Libros
- `GET /api/books` - Lista de libros
- `GET /api/books?search=...` - Buscar libros
- `GET /api/books/:id` - Detalle de un libro

### Préstamos
- `GET /api/loans` - Mis préstamos
- `POST /api/loans` - Crear préstamo
- `PUT /api/loans/:id/devolver` - Devolver libro
- `GET /api/loans/vencidos` - Préstamos vencidos (solo bibliotecarios)

### Admin
- `GET /api/admin/stats` - Estadísticas (solo admins)
- `GET /api/admin/logs` - Logs del sistema (solo admins)
- `GET /api/admin/credentials` - Gestión de credenciales (solo admins)

## Troubleshooting

### Error: "Cannot connect to backend"
- Verifica que el backend está corriendo: `docker-compose logs backend`
- Comprueba que la URL en `.env.local` es correcta

### Error: "Database connection refused"
- Espera 10 segundos después de `docker-compose up` para que PostgreSQL inicie
- Verifica que el puerto 5432 no esté en uso

### Error: "Port already in use"
Cambia los puertos en `docker-compose.yaml`:
```yaml
ports:
  - "3001:3000"  # Frontend en 3001 en lugar de 3000
  - "5001:5000"  # Backend en 5001 en lugar de 5000
```

Y actualiza `.env.local`:
```env
NEXT_PUBLIC_API_URL=http://localhost:5001
```

### Regenerar base de datos
```bash
docker-compose down -v
docker-compose up --build
```

## Desarrollo

El `docker-compose.yaml` incluye volúmenes para hot reload:

```yaml
volumes:
  - .:/app  # Cambios en código se reflejan automáticamente
```

Si los cambios no se reflejan, reinicia:
```bash
docker-compose restart frontend
docker-compose restart backend
```

## Producción

Para usar en producción:

1. **Cambia JWT_SECRET** por una clave segura
2. **Actualiza CORS_ORIGIN** con tu dominio real
3. **Usa variables de entorno seguras** (no en docker-compose.yaml)
4. **Habilita HTTPS** con nginx/reverse proxy
5. **Configura backups** para PostgreSQL

Ejemplo con variables seguras:

```bash
docker-compose -e JWT_SECRET="$(openssl rand -base64 32)" up -d
```

O usa un archivo `.env` separado:

```bash
docker-compose --env-file .env.production up -d
```
