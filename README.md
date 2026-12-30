# Georgina Atelier

Tienda online y panel administrativo para **Georgina Atelier**, una boutique de vestidos y accesorios.

- `frontend/` — Next.js 16 (App Router, React 19, Tailwind CSS 4)
- `backend/` — NestJS 12 + Prisma 7 + PostgreSQL
- `docker-compose.yml` — PostgreSQL local

## Requisitos

- Node.js 24+
- pnpm (backend) y npm (frontend)
- Docker + Docker Compose

## Puesta en marcha

```bash
# 1. Base de datos
docker compose up -d

# 2. Backend
cd backend
cp .env.example .env
pnpm install
pnpm prisma migrate dev --name init
pnpm db:seed
pnpm start:dev
```

La API queda en `http://localhost:3001` y la documentación Swagger en
`http://localhost:3001/api/docs`.

```bash
# 3. Frontend (en otra terminal)
cd frontend
cp .env.example .env.local
npm install
npm run dev
```

La tienda queda en `http://localhost:3000` y el panel en
`http://localhost:3000/admin`.

## Credenciales iniciales

El seed crea la administradora con las variables `ADMIN_EMAIL`, `ADMIN_PASSWORD`
y `ADMIN_NAME` de `backend/.env`. Define un correo y una contraseña propios antes
de ejecutar el seed; no hay credenciales por defecto en el repositorio.

## Variables de entorno

### Backend (`backend/.env.example`)

| Variable | Descripción |
| --- | --- |
| `PORT` | Puerto de la API (3001) |
| `DATABASE_URL` | Cadena de conexión PostgreSQL |
| `JWT_SECRET` | Secreto de firma, mínimo 32 caracteres |
| `JWT_EXPIRES_IN` | Duración del token (7d) |
| `CORS_ORIGIN` | Origen(es) permitidos, separados por coma |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` / `ADMIN_NAME` | Administradora inicial |
| `STORAGE_DRIVER` | `local`, `vercel-blob`, `cloudinary` o `s3` |
| `UPLOAD_DIR` | Carpeta local de uploads |
| `MAX_FILE_SIZE_MB` | Tamaño máximo por imagen (4 por defecto) |
| `BLOB_READ_WRITE_TOKEN` | Token de Vercel Blob para desarrollo local |
| `BLOB_PREFIX` | Prefijo de las rutas en Vercel Blob (`georgina-atelier`) |
| `SEED_DEMO_DATA` | `true` para sembrar eventos/pedidos de ejemplo |

### Frontend (`frontend/.env.example`)

| Variable | Descripción |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | URL pública de la API |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | Número de WhatsApp sin `+` ni espacios |
| `NEXT_PUBLIC_STORE_NAME` | Nombre de la tienda |
| `NEXT_PUBLIC_CURRENCY` | Moneda (`EUR` por defecto) |

> Las fotos del seed están en `backend/uploads/seed` y se incluyen solo como
> imágenes de demostración. Reemplázalas por las fotos reales de la boutique
> desde el panel de productos.

## Apariencia de la tienda

Desde **Admin → Configuración** (`/admin/configuracion`) puedes cambiar la paleta
de la tienda (paletas predefinidas o colores manuales). La configuración se
guarda en la tabla `StoreSettings`, se expone en `GET /settings` (público) y se
actualiza con `PATCH /settings` (JWT). Solo afecta a la tienda pública; el panel
administrativo conserva su paleta.

## Scripts útiles

```bash
# Backend
pnpm prisma:generate      # regenerar Prisma Client
pnpm prisma:migrate       # crear/aplicar migraciones en desarrollo
pnpm db:push              # sincronizar esquema sin migración
pnpm db:seed              # ejecutar seed
pnpm db:studio            # abrir Prisma Studio
pnpm test                 # tests unitarios
pnpm run test:e2e         # e2e (requiere PostgreSQL)
pnpm run build            # prisma generate + nest build

# Frontend
npm run dev
npm run build
npm run lint
```

## API

| Método | Ruta | Acceso |
| --- | --- | --- |
| `POST` | `/auth/login` | Público |
| `GET` | `/auth/me` | Admin |
| `GET` | `/categories` | Público |
| `POST/PATCH/DELETE` | `/categories/...` | Admin |
| `GET` | `/products` | Público |
| `GET` | `/products/:id` | Público |
| `POST/PATCH/DELETE` | `/products/...` | Admin |
| `POST` | `/uploads` | Admin |
| `POST` | `/orders` | Público |
| `GET/PATCH` | `/orders/...` | Admin |
| `POST` | `/analytics/event` | Público |
| `GET` | `/analytics/summary` | Admin |
| `GET` | `/health` | Público |

Los endpoints públicos están marcados con `@Public()`; el resto pasa por el
guard JWT global.

## Flujo de pedidos y stock

1. La clienta arma el carrito y pulsa **Pedir por WhatsApp**.
2. El frontend registra un pedido `PENDING` y abre WhatsApp con el resumen.
3. La administradora revisa el pedido en `/admin/pedidos`.
4. Al marcarlo como **Vendido**, el backend, dentro de una transacción:
   - valida que haya stock suficiente,
   - descuenta las cantidades,
   - actualiza `inStock` a `false` cuando el stock llega a 0.
5. Los pedidos cancelados no modifican el stock.

## Almacenamiento de imágenes

Por defecto se usa almacenamiento local en `backend/uploads` y las imágenes se
sirven en `/uploads/...`. La interfaz `StorageDriver` permite usar:

- **Vercel Blob** con `STORAGE_DRIVER=vercel-blob` y un Blob store de acceso
  público conectado al proyecto. En Vercel la autenticación usa OIDC
  (`BLOB_STORE_ID` + `VERCEL_OIDC_TOKEN`, automáticos al conectar el store); en
  local usa `BLOB_READ_WRITE_TOKEN`. `BLOB_PREFIX` es opcional y por defecto es
  `georgina-atelier`.
- **Cloudinary** con `STORAGE_DRIVER=cloudinary` y `CLOUDINARY_CLOUD_NAME`,
  `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` y opcionalmente
  `CLOUDINARY_FOLDER`.
- **S3** queda pendiente de implementar.

En Vercel el sistema de archivos es efímero: el driver local usa `/tmp/uploads`
y las imágenes subidas no sobreviven entre invocaciones. Para producción en
Vercel usa Vercel Blob (recomendado) o Cloudinary.

Cada archivo se limita a **4 MB** y el frontend sube las imágenes de una en una
para respetar el límite de 4.5 MB por petición de las funciones de Vercel.

## Despliegue del backend en Vercel

El backend usa el preset de NestJS con `src/main.ts`. Variables de entorno en
**Production**:

- Obligatorias: `DATABASE_URL`, `JWT_SECRET` (mínimo 32 caracteres).
- Recomendada: `CORS_ORIGIN` (URL del frontend en Vercel, separando varias por coma).
- Para subir imágenes con Vercel Blob: `STORAGE_DRIVER=vercel-blob` y el Blob
  store de acceso **público** conectado al proyecto (aporta `BLOB_STORE_ID` y
  OIDC; opcionalmente `BLOB_PREFIX`). Si usas Cloudinary:
  `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` y
  opcionalmente `CLOUDINARY_FOLDER`.
- Opcionales: `JWT_EXPIRES_IN`, `MAX_FILE_SIZE_MB` (4 en Vercel).
- Solo para ejecutar el seed contra la base de datos:
  `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NAME`, `SEED_DEMO_DATA`.

Aplica las migraciones con `pnpm prisma migrate deploy` usando la
`DATABASE_URL` de producción.

## Notas de producción

- Cambia `JWT_SECRET`, `ADMIN_PASSWORD` y el número de WhatsApp.
- El token del panel se guarda en `localStorage`; para una seguridad mayor se
  puede migrar a cookies `httpOnly` con un BFF de Next.js.
- Añade rate limiting a `POST /orders`, `POST /analytics/event` y al login si la
  tienda recibe tráfico alto.
# georgina-store
