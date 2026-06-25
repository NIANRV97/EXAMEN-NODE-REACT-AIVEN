FROM node:22-slim AS deps
WORKDIR /app
RUN corepack enable

ENV CI=true

# Manifests.
COPY package.json pnpm-workspace.yaml ./
COPY apps/web/package.json apps/web/package.json

# Instalación del workspace + rebuild de esbuild.
RUN pnpm install --ignore-scripts && \
    pnpm rebuild esbuild

# Copiamos el código fuente a una ruta NUEVA para no pisar los symlinks
# de node_modules que pnpm creó en apps/web/.
COPY apps/web/src /src/apps-web/src
COPY apps/web/index.html /src/apps-web/index.html
COPY apps/web/vite.config.ts /src/apps-web/vite.config.ts
COPY apps/web/tsconfig.json /src/apps-web/tsconfig.json
COPY apps/web/nginx.conf /src/apps-web/nginx.conf

# Vinculamos los node_modules y package.json del workspace a la nueva ruta.
RUN ln -s /app/apps/web/node_modules /src/apps-web/node_modules && \
    ln -s /app/apps/web/package.json /src/apps-web/package.json && \
    ln -s /app/node_modules /src/node_modules && \
    ln -s /app/package.json /src/package.json && \
    ln -s /app/pnpm-workspace.yaml /src/pnpm-workspace.yaml && \
    ls -la /src/apps-web/

# Construimos invocando el binario de vite directamente.
WORKDIR /src/apps-web
ARG VITE_API_URL=http://localhost:3000/api
ENV VITE_API_URL=$VITE_API_URL
# Buscamos el binario de vite dentro del store de pnpm y lo ejecutamos con Node.
RUN CI=true node /app/apps/web/node_modules/vite/bin/vite.js build

FROM nginx:1.27-alpine AS runner
COPY --from=deps /src/apps-web/dist /usr/share/nginx/html
COPY apps/web/nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
