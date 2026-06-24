# Back-Paopsicope

Backend API para Paola Psicopé. Proporciona autenticación, productos, órdenes y pagos.

## Stack

- Next.js 16 App Router (solo API routes)
- TypeScript
- Prisma 7 + SQLite
- JWT + bcrypt
- Mercado Pago

## Variables de entorno

Copiar `.env.example` a `.env` y completar:

```bash
DATABASE_URL="file:./dev.db"
JWT_SECRET="your-super-secret-jwt-key"
ALLOWED_ORIGINS="https://paolapsicope.vercel.app,http://localhost:3000"
FRONTEND_URL="https://paolapsicope.vercel.app"
MP_ACCESS_TOKEN=""
```

## Comandos

```bash
npm install
npm run prisma:seed
npm run dev
```

## Deploy en Railway

1. Crear proyecto desde repo `Back-Paopsicope`
2. Configurar variables de entorno
3. Railway ejecutará `npm install` (postinstall genera Prisma client) y `npm run build`

## Notas

- SQLite es útil para desarrollo local. Para producción en Railway se recomienda migrar a PostgreSQL.
- `ALLOWED_ORIGINS` debe incluir el dominio del frontend en Vercel.
