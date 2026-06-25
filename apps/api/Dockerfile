FROM node:22-slim AS deps
WORKDIR /app
RUN corepack enable

ENV CI=true

# Manifests.
COPY package.json pnpm-workspace.yaml ./
COPY apps/api/package.json apps/api/package.json

# Instalación del workspace + rebuild de scripts protegidos.
RUN pnpm install --filter api --ignore-scripts && \
    pnpm rebuild --filter api @prisma/engines @prisma/client prisma esbuild

# Copiamos el código fuente a una ruta NUEVA para no pisar los symlinks
# de node_modules que pnpm creó en apps/api/.
COPY apps/api/src /src/apps-api/src
COPY apps/api/prisma /src/apps-api/prisma
COPY apps/api/tsconfig.json /src/apps-api/tsconfig.json

# Vinculamos los node_modules y package.json del workspace a nuestra nueva ruta de código.
RUN ln -s /app/apps/api/node_modules /src/apps-api/node_modules && \
    ln -s /app/apps/api/package.json /src/apps-api/package.json && \
    ln -s /app/node_modules /src/node_modules && \
    ln -s /app/package.json /src/package.json && \
    ln -s /app/pnpm-workspace.yaml /src/pnpm-workspace.yaml && \
    ls -la /src/apps-api/

# Construimos invocando los binarios directamente con rutas absolutas.
WORKDIR /src/apps-api
ENV PRISMA_ENGINES_CHECKSUM_IGNORE_MISSING=1
RUN CI=true node /app/apps/api/node_modules/prisma/build/index.js generate && \
    CI=true node /app/apps/api/node_modules/typescript/bin/tsc -p tsconfig.json

FROM node:22-slim AS runner
WORKDIR /app
ENV NODE_ENV=production

# Prisma 5 necesita libssl 1.1 para cargar el query engine nativo.
# En node:22-slim no viene por defecto; lo instalamos aquí.
RUN apt-get update -y && \
    apt-get install -y --no-install-recommends openssl ca-certificates && \
    rm -rf /var/lib/apt/lists/*

RUN corepack enable

# Tomamos los artefactos ya construidos.
COPY --from=deps /src/apps-api/dist ./apps/api/dist
COPY --from=deps /src/apps-api/prisma ./apps/api/prisma
COPY --from=deps /app/apps/api/package.json ./apps/api/package.json
COPY --from=deps /app/apps/api/node_modules ./apps/api/node_modules
COPY --from=deps /app/package.json /app/pnpm-workspace.yaml ./
COPY --from=deps /app/node_modules ./node_modules

WORKDIR /app/apps/api
ENV PRISMA_ENGINES_CHECKSUM_IGNORE_MISSING=1
EXPOSE 3000

# Cert CA de Aiven: si existe apps/api/certs/ca.pem en el contexto de build,
# se copia dentro de la imagen. Si no, Prisma igual acepta ssl-mode=REQUIRED
# sin validar CA. Si descargas el CA cert de Aiven Console y lo pones en
# apps/api/certs/ca.pem, descomenta la línea de DATABASE_URL en .env que
# incluye sslmode=verify-ca&sslcert=./certs/ca.pem
COPY apps/api/certs ./certs

# Las migraciones se aplican con un job separado (pnpm exec prisma migrate deploy)
# o desde el host. Aquí solo arrancamos el servidor para que /health responda
# aún si la DB no está disponible.
CMD ["node", "dist/server.js"]
