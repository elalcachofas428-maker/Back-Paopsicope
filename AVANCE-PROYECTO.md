# Avance del Proyecto — Paola. Psicopé

> Documento de seguimiento del avance. No técnico.

---

## Qué es el proyecto

**Paola. Psicopé** es una tienda online de recursos psicopedagógicos digitales. Vende materiales descargables (PDF) para profesionales, docentes y familias que trabajan con niños en áreas como lectoescritura, dislexia, matemática, atención y funciones ejecutivas.

---

## Estado actual

**Fase:** 5 — Backend real completada
**Estado general:** Full-stack con Prisma + SQLite, API REST, autenticación real con JWT + bcrypt

---

## Qué está funcionando

### Frontend
- **Home** — Presentación completa con secciones: hero, categorías, productos destacados, cómo funciona, diferenciales
- **Tienda** — Catálogo con filtros por categoría, edad y nivel. Productos vía API desde DB
- **Detalle de producto** — Información completa, agregar al carrito
- **Sobre mí** — Página personal con historia, filosofía y valores
- **Login / Registro** — Autenticación real con bcrypt + JWT + cookies httpOnly
- **Perfil** — Área privada del usuario con historial de compras desde DB
- **Páginas legales** — Privacidad, términos, devolución, contacto
- **Admin panel** — Dashboard, CRUD productos (crear, editar, eliminar) con DB real

### Backend (NUEVO)
- **Prisma 7 + SQLite** con adapter better-sqlite3
- **API Routes** (Next.js App Router):
  - `POST /api/auth/register` — Registro con bcrypt
  - `POST /api/auth/login` — Login con JWT + cookie
  - `POST /api/auth/logout` — Cierre de sesión
  - `GET /api/auth/me` — Sesión activa
  - `GET /api/products` — Listar productos
  - `GET /api/products/[id]` — Producto individual
  - `POST /api/products` — Crear producto (admin)
  - `PUT /api/products/[id]` — Actualizar producto
  - `DELETE /api/products/[id]` — Eliminar producto
  - `GET /api/orders` — Órdenes del usuario
  - `POST /api/orders` — Crear orden
- **Seed**: 6 categorías, 8 productos, admin user (`admin@paolapsicope.com / admin123`)

### Funcionalidades
- **Carrito de compras** — localStorage, persiste en navegador
- **Filtros de tienda** — Por categoría, rango de edad, nivel de dificultad
- **Sesión de usuario** — Autenticación real con JWT (7 días de expiración)
- **Navegación responsive** — Funciona en celular, tablet y desktop
- **Identidad visual** — Paleta púrpura vibrante consistente en toda la plataforma

---

## Lo que falta (próximos pasos)

### Fase 6 — Pagos
- Integración con pasarela de pago (Mercado Pago, Stripe, etc.)

### Fase 7 — IA
- Sugerencias inteligentes de recursos
- Generación de contenido asistida

---

## Resumen de avance

| Fase | Descripción | Estado |
|---|---|---|
| 1 | Scaffold + UI base | ✅ Completada |
| 2 | Catálogo + productos | ✅ Completada |
| 3.1 | Usuarios (auth mock) | ✅ Completada |
| 3.2 | Compras mock | ✅ Completada |
| 4 | Panel admin | ✅ Completada |
| 5 | Backend real (Prisma + SQLite + API) | ✅ Completada |
| 6 | Pagos | ⏳ Pendiente |
| 7 | IA | ⏳ Pendiente |

---

*Última actualización: 24 de junio de 2026*
