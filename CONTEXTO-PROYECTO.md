# Contexto Técnico — Paola. Psicopé

> Para continuar el proyecto en otro chat, pegar este documento como contexto inicial.

---

## Identidad del proyecto

**Nombre:** Paola. Psicopé
**Tipo:** Plataforma e-commerce de recursos psicopedagógicos digitales
**Stack:** Next.js 16 (App Router) + TypeScript + Tailwind CSS v4 + lucide-react + Prisma 7 + SQLite
**Estado actual:** Full-stack con backend real (API REST, auth JWT, DB SQLite)
**Repo:** `https://github.com/Ati1901/paolapsique` (privado, branch `master`)

---

## Arquitectura

```
src/
├── app/                          # Rutas (App Router)
│   ├── api/                      # API Routes (backend)
│   │   ├── auth/
│   │   │   ├── login/route.ts    # POST — login con JWT
│   │   │   ├── register/route.ts # POST — registro con bcrypt
│   │   │   ├── logout/route.ts   # POST — cerrar sesión
│   │   │   └── me/route.ts       # GET — usuario activo
│   │   ├── products/
│   │   │   ├── route.ts          # GET (listar), POST (crear)
│   │   │   └── [id]/route.ts     # GET, PUT, DELETE
│   │   └── orders/
│   │       └── route.ts          # GET (listar), POST (crear)
│   ├── layout.tsx                # Root layout — AuthProvider > CartProvider > OrderProvider > ProductProvider > Navbar + Footer
│   ├── globals.css               # Tailwind v4 @theme inline — paleta violeta
│   ├── page.tsx                  # Home (Hero, Categorías, Destacados, Cómo funciona, Diferenciales)
│   ├── tienda/
│   ├── checkout/
│   ├── login/page.tsx            # Formulario login (API real)
│   ├── registro/page.tsx         # Formulario registro (API real)
│   ├── perfil/page.tsx           # Perfil protegido + historial compras (API real)
│   ├── admin/                    # Panel admin (Dashboard + CRUD productos)
│   └── ... (resto de páginas)
├── components/
│   ├── auth/
│   │   ├── LoginForm.tsx
│   │   ├── RegisterForm.tsx
│   │   ├── ProtectedRoute.tsx
│   │   └── AdminRoute.tsx
│   ├── admin/
│   │   └── ProductForm.tsx
│   ├── cart/
│   ├── layout/
│   ├── products/
│   ├── sections/
│   └── ui/
├── context/
│   ├── AuthContext.tsx            # Auth via API (JWT + cookie httpOnly)
│   ├── CartContext.tsx            # Carrito — localStorage
│   ├── ProductContext.tsx         # Productos via API
│   └── OrderContext.tsx           # Órdenes via API
├── data/
│   ├── products.ts               # Mock data para seed
│   └── library.ts                # Estructura mock para futura biblioteca
├── lib/
│   ├── prisma.ts                 # Prisma client singleton (adapter better-sqlite3)
│   ├── auth.ts                   # JWT create/verify con jose
│   ├── constants.ts
│   └── utils.ts
└── types/
    └── index.ts
```

---

## Paleta de colores (Tailwind v4 @theme)

```css
--color-primary: #7C3AED;
--color-primary-dark: #5B21B6;
--color-primary-light: #A78BFA;
--color-primary-50: #F3EEFF;
--color-yellow: #FBBF24;
--color-coral: #F97316;
--color-turquoise: #06B6D4;
--color-green: #22C55E;
--color-pink: #EC4899;
--color-surface: #FFFFFF;
--color-surface-alt: #FAF5FF;
--color-text: #1E1B4B;
--color-text-muted: #6B7280;
--color-border: #E5E7EB;
--color-success: #22C55E;
--color-error: #EF4444;
```

---

## Base de datos (Prisma 7 + SQLite)

### Esquema

- **User**: id, name, email (unique), password (bcrypt), createdAt
- **Category**: slug (PK), name, description, icon, color
- **Product**: id, title, description, price, categorySlug (FK → Category), image, badge?, featured, age, level, features (JSON string), objectives (JSON string), createdAt
- **Order**: id, userId (FK → User), total, status, customerName, customerEmail, createdAt
- **OrderItem**: id, orderId (FK → Order), productId (FK → Product), quantity, price

### Seed
```bash
npm run prisma:seed   # Poblar DB con 6 categorías, 8 productos, admin user
npm run prisma:reset  # Resetear DB
```

---

## Autenticación (JWT + httpOnly cookie)

- **Login**: POST /api/auth/login → bcrypt verify → JWT (7 días) → Set-Cookie httpOnly
- **Register**: POST /api/auth/register → bcrypt hash → create user → JWT → Set-Cookie
- **Logout**: POST /api/auth/logout → Clear-Cookie
- **Me**: GET /api/auth/me → verify JWT from Cookie → return user

### Admin
- Email: `admin@paolapsicope.com` / Password: `admin123`
- Seeded por defecto, detectable via `isAdmin` en AuthContext

---

## API Routes

| Método | Ruta | Auth | Descripción |
|---|---|---|---|
| POST | /api/auth/register | — | Registrar usuario |
| POST | /api/auth/login | — | Iniciar sesión |
| POST | /api/auth/logout | — | Cerrar sesión |
| GET | /api/auth/me | Cookie | Usuario activo |
| GET | /api/products | — | Listar productos |
| GET | /api/products/[id] | — | Producto individual |
| POST | /api/products | — | Crear producto |
| PUT | /api/products/[id] | — | Actualizar producto |
| DELETE | /api/products/[id] | — | Eliminar producto |
| GET | /api/orders | Cookie | Órdenes del usuario |
| POST | /api/orders | — | Crear orden |

---

## Rutas activas (33 total)

| Ruta | Tipo | Descripción |
|---|---|---|
| `/` | Static | Home completa |
| `/tienda` | Static | Catálogo con filtros |
| `/tienda/[id]` | SSG | Detalle de producto |
| `/checkout` | Client | Checkout (formulario + resumen) |
| `/checkout/confirmacion` | Client | Confirmación post-compra |
| `/login` | Client | Login (API real) |
| `/registro` | Client | Registro (API real) |
| `/perfil` | Client | Perfil protegido + historial |
| `/admin` | Client | Dashboard admin |
| `/admin/productos` | Client | CRUD productos |
| `/admin/productos/nuevo` | Client | Crear producto |
| `/admin/productos/[id]/editar` | Client | Editar producto |
| `/sobre-nosotros` | Static | Página personal |
| `/contacto` | Static | Contacto |
| `/privacidad` | Static | Política privacidad |
| `/terminos` | Static | Términos |
| `/devolucion` | Static | Devolución |
| API routes (6) | ƒ Dynamic | Backend |

---

## Fases completadas

| Fase | Estado |
|---|---|
| 1. Scaffold + UI base | ✅ |
| 2. Catálogo + carrito | ✅ |
| 3.1 Auth mock | ✅ |
| 3.2 Compras mock | ✅ |
| 4. Panel admin | ✅ |
| 5. Backend real (Prisma + SQLite + API) | ✅ |

## Fases pendientes

| Fase | Descripción |
|---|---|
| 6 | Pagos integrados (Mercado Pago / Stripe) |
| 7 | IA generativa (sugerencias, etc.) |

---

## Convenciones

- **Componentes:** `export default function Nombre()`, `"use client"` solo donde hooks
- **Estilos:** Tailwind utility classes, variables CSS vía `var(--*)`, `cn()` para condicionales
- **Tipado:** Interfaces en `types/index.ts`, props tipadas explícitamente
- **Archivos:** kebab-case para archivos, PascalCase para componentes
- **API:** Route Handlers de Next.js App Router, sin middleware aún
- **Build:** `npm run build` debe pasar limpio (0 errores TS, 0 warnings)

---

## Comandos útiles

```bash
npm run dev              # Desarrollo
npm run build            # Build producción
npm run lint             # Lint
npm run prisma:seed      # Poblar base de datos
npm run prisma:reset     # Resetear DB
npx prisma db seed       # Seed vía Prisma
npx prisma generate      # Regenerar cliente Prisma
npx prisma migrate dev   # Nueva migración
```

---

## Notas importantes

- **Base de datos:** SQLite local (`dev.db`), migrable a PostgreSQL cambiando `provider` en schema
- **Auth:** JWT con cookies httpOnly, 7 días de expiración
- **Passwords:** Hasheadas con bcrypt (10 rounds)
- **Prisma 7:** Usa adapter-based client (`@prisma/adapter-better-sqlite3`)
- **Imágenes:** Placeholders con iniciales/iconos (sin imágenes reales)
- **Pagos:** NO implementados — modo demo
- **Tailwind v4:** Config CSS-first, NO tailwind.config.ts
- **Next.js 16:** App Router, Turbopack
- **El repo es privado** en `github.com/Ati1901/paolapsique`
