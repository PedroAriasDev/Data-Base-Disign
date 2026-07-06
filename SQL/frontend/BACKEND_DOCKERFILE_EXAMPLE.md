# Ejemplo de Dockerfile para tu Backend

Usa este archivo como referencia para crear el `Dockerfile` en tu proyecto backend.

## Para Node.js/Express

Crea `tu-backend/Dockerfile`:

```dockerfile
FROM node:18-alpine

WORKDIR /app

# Copiar archivos de dependencias
COPY package.json pnpm-lock.yaml ./

# Instalar pnpm y dependencias
RUN npm install -g pnpm
RUN pnpm install --frozen-lockfile

# Copiar código fuente
COPY . .

# Si necesitas migrations de base de datos
# RUN npm run migrate

EXPOSE 5000

# Comando para iniciar en desarrollo
CMD ["pnpm", "dev"]

# Para producción, cambia a:
# CMD ["pnpm", "start"]
```

## Para Python/Flask

Crea `tu-backend/Dockerfile`:

```dockerfile
FROM python:3.11-slim

WORKDIR /app

# Instalar dependencias del sistema
RUN apt-get update && apt-get install -y \
    gcc \
    postgresql-client \
    && rm -rf /var/lib/apt/lists/*

# Copiar requirements
COPY requirements.txt .

# Instalar dependencias Python
RUN pip install --no-cache-dir -r requirements.txt

# Copiar código fuente
COPY . .

# Variables de entorno
ENV FLASK_APP=app.py
ENV FLASK_ENV=development

EXPOSE 5000

CMD ["python", "-m", "flask", "run", "--host=0.0.0.0"]
```

## Para Python/FastAPI

Crea `tu-backend/Dockerfile`:

```dockerfile
FROM python:3.11-slim

WORKDIR /app

# Instalar dependencias del sistema
RUN apt-get update && apt-get install -y \
    gcc \
    postgresql-client \
    && rm -rf /var/lib/apt/lists/*

# Copiar requirements
COPY requirements.txt .

# Instalar dependencias Python
RUN pip install --no-cache-dir -r requirements.txt

# Copiar código fuente
COPY . .

EXPOSE 5000

CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "5000", "--reload"]
```

## Para Django

Crea `tu-backend/Dockerfile`:

```dockerfile
FROM python:3.11-slim

WORKDIR /app

# Instalar dependencias del sistema
RUN apt-get update && apt-get install -y \
    gcc \
    postgresql-client \
    && rm -rf /var/lib/apt/lists/*

# Copiar requirements
COPY requirements.txt .

# Instalar dependencias Python
RUN pip install --no-cache-dir -r requirements.txt

# Copiar código fuente
COPY . .

# Migrations
RUN python manage.py migrate

EXPOSE 5000

CMD ["gunicorn", "config.wsgi:application", "--bind", "0.0.0.0:5000"]
```

## Crea también .dockerignore en tu backend

`tu-backend/.dockerignore`:

```
__pycache__
*.pyc
node_modules
npm-debug.log
.env.local
.git
.gitignore
venv
env
.vscode
.idea
dist
build
*.egg-info
.pytest_cache
```

## Variables de Entorno que el Frontend Espera

Tu backend debe estar configurado para aceptar estas variables:

```bash
DATABASE_URL=postgresql://uniarchive_user:uniarchive_password_123@db:5432/uniarchive_db
JWT_SECRET=tu_jwt_secret_muy_seguro_cambiar_en_produccion
NODE_ENV=development
PORT=5000
CORS_ORIGIN=http://localhost:3000
```

Asegúrate de leer estas variables en tu código backend (ej: con `process.env` en Node o `os.getenv()` en Python).
