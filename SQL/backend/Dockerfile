# ================================================================
# Dockerfile — Backend Node.js/TypeScript (biblioteca-backend)
# Ubicación esperada: uniarchive/backend/Dockerfile
# ================================================================

FROM node:20-alpine

WORKDIR /app

# Copiar manifests primero (aprovecha la caché de capas de Docker:
# si no cambiaron las dependencias, no reinstala en cada build)
COPY package.json package-lock.json ./

RUN npm install

# Copiar el resto del código fuente
COPY . .

# Compilar TypeScript → carpeta dist/
RUN npm run build

EXPOSE 4000

CMD ["node", "dist/server.js"]
