# Activity Exam — Node.js API + React/Vite Microfront

Proyecto fullstack con arquitectura limpia (SOLID, POO, interfaces, Saga),
desplegado con Docker sobre MySQL en Aiven.

- **API REST**: Node.js + Express + TypeScript + Prisma 5.
- **Microfront**: React + Vite + TypeScript, servido con Nginx.
- **Base de datos**: MySQL en Aiven (gestionada externamente).
- **Build**: pnpm workspaces + Docker multi-stage.

---

## 1. Requisitos

- Node.js 22.x (recomendado) o >=20.x.
- pnpm 11.x (`corepack enable && corepack prepare pnpm@11.0.0 --activate`).
- Docker 24+ y Docker Compose v2 (`docker compose ...`).
- Una instancia MySQL en Aiven (o cualquier MySQL 8.x accesible).

---

## 2. Configuración de variables de entorno

Copia el archivo de ejemplo y rellena los valores reales:

```bash
cp .env.example .env
```

Edita `.env` con los datos de Aiven Console → tu servicio → Overview:

```env
# API
PORT=3000
NODE_ENV=production
CORS_ORIGIN=http://localhost:5173

# Puertos del HOST (opcional, si necesitas evitar conflictos con otro deploy)
API_PORT=3000
WEB_PORT=5173

# Aiven MySQL / Prisma
DATABASE_URL="mysql://avnadmin:TU_PASSWORD@TU_HOST_AIVEN:TU_PORT/defaultdb?sslaccept=strict"

# Frontend (se inyecta como build-arg al construir la imagen del web)
VITE_API_URL=http://localhost:3000/api
```

> Si Aiven te entrega un certificado CA, guárdalo en `apps/api/certs/ca.pem`
> y añade a la URL: `&sslcert=./certs/ca.pem&sslaccept=strict`.

> Si ya tienes otro servicio en los puertos `3000`/`5173`, cambia
> `API_PORT` y `WEB_PORT` en `.env` (por ejemplo `API_PORT=3001`,
> `WEB_PORT=5174`). El puerto interno del contenedor sigue siendo `3000`
> para la API y `80` para nginx; las variables solo afectan al mapeo
> host → contenedor. Ajusta también `VITE_API_URL` para que apunte al
> nuevo `API_PORT`.

---

## 3. Instalación local (opcional)

Solo necesaria si quieres correr sin Docker:

```bash
pnpm install
pnpm api:generate   # genera el Prisma Client
pnpm dev            # arranca api en :3000 y web en :5173 en paralelo
```

---

## 4. Despliegue con Docker (recomendado)

### 4.1. Compilar las imágenes

```bash
docker compose build
```

Esto construye dos imágenes multi-stage:
- `examen-node-react-aiven-api` (Node 22-slim + dist/server.js).
- `examen-node-react-aiven-web` (nginx 1.27-alpine sirviendo dist/).

### 4.2. Aplicar migraciones a Aiven (una sola vez)

Las migraciones **no se ejecutan automáticamente** en cada arranque del
contenedor para evitar bucles de reinicio si la DB está caída. Aplícalas
desde el host o un job separado:

```bash
docker compose run --rm api pnpm exec prisma migrate deploy
```

Si es la primera vez y quieres crear el esquema desde cero:

```bash
docker compose run --rm api pnpm exec prisma migrate deploy
# O equivalentemente, desde local:
pnpm api:migrate
```

### 4.3. Levantar los servicios

```bash
docker compose up -d
```

Verifica el estado:

```bash
docker compose ps
```

Salida esperada:

```
NAME                            STATUS          PORTS
examen-node-react-aiven-api-1   Up (healthy)    0.0.0.0:3000->3000/tcp
examen-node-react-aiven-web-1   Up (healthy)    0.0.0.0:5173->80/tcp
```

### 4.4. Comprobar que todo responde

```bash
# API health
curl http://localhost:3000/health
# → {"status":"ok"}

# Frontend (SPA)
curl -I http://localhost:5173/
# → HTTP/1.1 200 OK

# Logs en vivo
docker compose logs -f api
docker compose logs -f web
```

### 4.5. Detener todo

```bash
docker compose down
```

Para también borrar imágenes y volúmenes huérfanos:

```bash
docker compose down --rmi all --volumes
```

---

## 5. Endpoints de la API

Base URL: `http://localhost:3000/api`

Documentación Swagger:

- UI: `http://localhost:3000/api-docs`
- OpenAPI JSON: `http://localhost:3000/api-docs.json`

### 5.1. Crear actividad (dispara el saga `RegisterActivitySaga`)

```bash
curl -X POST http://localhost:3000/api/activities \
  -H "Content-Type: application/json" \
  -d '{"userId":1,"activity":"Login del usuario","status":"Initiated"}'
```

Respuesta: `201 Created` con el objeto `Activity` registrado.

### 5.2. Listar actividades

```bash
curl http://localhost:3000/api/activities
```

### 5.3. Obtener actividad por id

```bash
curl http://localhost:3000/api/activities/1
```

`404 Not Found` si no existe.

### 5.4. Actualizar actividad

```bash
curl -X PUT http://localhost:3000/api/activities/1 \
  -H "Content-Type: application/json" \
  -d '{"userId":1,"activity":"Login del usuario actualizado","status":"inProcess"}'
```

Actualiza `userId`, `activity` y `status`.

### 5.5. Actualizar estado

```bash
curl -X PATCH http://localhost:3000/api/activities/1/status \
  -H "Content-Type: application/json" \
  -d '{"status":"finished"}'
```

Estados válidos: `Initiated`, `inProcess`, `finished`.

### 5.6. Eliminar actividad

```bash
curl -X DELETE http://localhost:3000/api/activities/1
```

- `204 No Content` si se borró correctamente.
- `404 Not Found` si la actividad no existe.
- `400 Bad Request` si el id no es un entero positivo.
- Al borrar también se eliminan sus `ActivitySagaLog` asociados.

### 5.7. Resumen CRUD

| Operación | Método   | Ruta                                | Códigos HTTP              |
|-----------|----------|-------------------------------------|---------------------------|
| Crear     | `POST`   | `/api/activities`                   | `201`, `422`              |
| Listar    | `GET`    | `/api/activities`                   | `200`                     |
| Obtener   | `GET`    | `/api/activities/:id`               | `200`, `400`, `404`       |
| Actualizar| `PUT`    | `/api/activities/:id`               | `200`, `400`, `404`, `422`|
| Cambiar estado| `PATCH`  | `/api/activities/:id/status`        | `200`, `400`, `404`, `422`|
| Eliminar  | `DELETE` | `/api/activities/:id`               | `204`, `400`, `404`       |

---

## 6. Arquitectura del proyecto

```
EXAMEN-NODE-REACT-AIVEN/
├── apps/
│   ├── api/                      # Node + Express + Prisma + Clean Architecture
│   │   ├── prisma/
│   │   │   └── schema.prisma     # Modelos User, Activity, ActivitySagaLog
│   │   └── src/
│   │       ├── domain/           # Entidades + interfaces de repositorios
│   │       ├── application/      # Casos de uso + Sagas
│   │       ├── infrastructure/   # PrismaActivityRepository, prismaClient
│   │       ├── presentation/     # Controllers, routes, middlewares
│   │       ├── shared/           # AppError, asyncHandler
│   │       ├── app.ts            # Configuración de Express
│   │       └── server.ts         # Bootstrap + shutdown handlers
│   └── web/                      # React + Vite + TypeScript
│       ├── nginx.conf            # SPA fallback + gzip + cache
│       ├── vite.config.ts
│       └── src/
│           └── main.tsx          # Componente App + fetch a /api/activities
├── docker-compose.yml            # Servicios api + web
├── apps/api/Dockerfile           # Multi-stage build + Prisma generate + tsc
├── apps/web/Dockerfile           # Multi-stage build + nginx runner
├── pnpm-workspace.yaml
└── .env / .env.example
```

### Capas de la API

- **domain**: `Activity`, `IActivityRepository`, `ActivityStatus`.
- **application**: `CreateActivityUseCase`, `ListActivitiesUseCase`,
  `UpdateActivityStatusUseCase` y `RegisterActivitySaga` (orquesta pasos
  con `ActivitySagaLog` y compensación básica).
- **infrastructure**: `PrismaActivityRepository` implementa
  `IActivityRepository` contra MySQL.
- **presentation**: `ActivityController` + `activity.routes` con validación
  Zod y `errorHandler` centralizado.

---

## 7. Verificación local sin Docker

Si prefieres iterar sin reconstruir imágenes:

```bash
# 1. Instalar
pnpm install

# 2. Generar cliente Prisma (necesario una vez)
pnpm api:generate

# 3. Aplicar migraciones a tu DB (Aiven o local)
pnpm api:migrate

# 4. Arrancar todo en modo watch
pnpm dev
```

- API: `http://localhost:3000/api/activities`
- Web: `http://localhost:5173`

---

## 8. Solución de problemas

### `Prisma Client could not locate the Query Engine for runtime "debian-openssl-3.0.x"`

`node:22-slim` (Debian 12) trae OpenSSL 3.0, pero Prisma 5 solo trae
los engines para `1.1.x` por defecto. El proyecto ya está configurado
para incluir ambos `binaryTargets`, pero si lo clonas y lo editas:

1. Asegúrate de que `apps/api/prisma/schema.prisma` incluye:
   ```prisma
   generator client {
     provider      = "prisma-client-js"
     binaryTargets = ["native", "debian-openssl-3.0.x", "debian-openssl-1.1.x"]
   }
   ```
2. Ejecuta `pnpm exec prisma generate` antes del build de Docker.

### "Can't reach database server"

- Comprueba que `DATABASE_URL` apunta al host/puerto correcto de Aiven.
- Verifica que tu IP está en la lista de IPs permitidas en Aiven Console
  (Networking → Allowed IPs).
- Aiven moderno usa `?ssl-mode=REQUIRED` (no `?sslaccept=strict`, que era
  el placeholder antiguo).
- Test rápido desde el host:
  ```bash
  DATABASE_URL="mysql://user:pass@host:puerto/db?ssl-mode=REQUIRED" \
    node -e "import('@prisma/client').then(async ({PrismaClient}) => { const p=new PrismaClient(); await p.\$connect(); console.log(await p.\$queryRaw\`SELECT VERSION()\`); await p.\$disconnect(); })"
  ```

### "No migration found in prisma/migrations"

La primera vez hay que generar la migración inicial con `prisma migrate dev`,
que la aplica y la guarda en `prisma/migrations/`:

```bash
cd apps/api
pnpm exec prisma migrate dev --name init
```

En despliegues siguientes basta con `pnpm exec prisma migrate deploy`.

### El contenedor `api` reinicia en bucle

El log mostrará el motivo (típicamente `prisma migrate deploy` falla porque
la DB no está accesible). El `CMD` del Dockerfile está separado del
migrate-deploy precisamente para evitar esto: el servidor arranca siempre,
los endpoints responden `/health` aunque la DB esté caída, y solo los
endpoints que tocan Prisma devuelven 500. Aplica la solución del punto
anterior o ejecuta la migración manualmente con
`docker compose run --rm api pnpm exec prisma migrate deploy`.

### El frontend carga pero no ve actividades

- En Docker, `VITE_API_URL` se pasa como **build-arg**, no como variable
  de entorno en runtime. Si la cambias en `.env`, debes rebuildear la
  imagen: `docker compose build web && docker compose up -d web`.
- Verifica que `CORS_ORIGIN` en `.env` permite el origen desde el que
  sirves el frontend (en local: `http://localhost:5173`).

### "Prisma failed to detect the libssl/openssl version" (warning, no error)

Es un warning inocuo en Debian 12. Si quieres silenciarlo, el Dockerfile
del api ya instala `openssl` y `ca-certificates` en el stage `runner`.
