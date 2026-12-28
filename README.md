# superstock-ecommerce

Tienda en línea de SuperStock (Cochabamba): catálogo, carrito, checkout con pago QR, seguimiento de pedidos y cuenta del cliente. Implementa los 48 diseños de "SuperStock — Rediseño ecommerce".

## Empezar

```bash
npm install
cp .env-template .env    # VITE_USE_MOCKS=true funciona sin backend
npm run dev
```

| Script | Qué hace |
| --- | --- |
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Compila a `dist/` |
| `npm run preview` | Sirve `dist/` |
| `npm run lint` | ESLint |

### Variables de entorno

| Variable | Uso |
| --- | --- |
| `VITE_API_URL` | URL del backend (ej. `https://api.superstock.com.bo`) |
| `VITE_USE_MOCKS` | El catálogo, las sucursales y la configuración **siempre** vienen del backend. `true` (por defecto): cuentas y pedidos se guardan en el navegador mientras el backend no tenga esas rutas (fase 2) · `false`: todo del backend · lista de áreas (`auth,account,orders`) |
| `VITE_MAINTENANCE_UNTIL` | Opcional, respaldo. El mantenimiento normalmente se activa desde el panel (Tienda online → Configuración) |

### Cuentas y pedidos en el navegador (hasta la fase 2)

- No hay datos de ejemplo: crea una cuenta desde "Crear cuenta". Se guarda en `localStorage` (`ss-local-db`).
- El pago QR se simula (se confirma solo a los ~15 s). **No publicar así**: en producción usar `VITE_USE_MOCKS=false` cuando existan las rutas de pedidos.
- No hay cupones hasta la fase 3.

## Estructura

```
src/
  api/          client.js (único fetch: token, JSON, ApiError, logout en 401) y config.js
  services/     una función por endpoint (catálogo siempre del backend; cuenta y pedidos según USE_MOCKS)
  mocks/        cuenta y pedidos guardados en el navegador (vacío, sin datos de ejemplo)
  stores/       zustand: auth, cart, favorites, zone, checkout (sessionStorage), ui
  hooks/        useAsync, useCatalogFilters, useCartActions, useCountdown, useReorder…
  constants/    rutas, datos de la tienda, categorías, estados de pedido, facturación
  content/      textos legales (términos, privacidad, devoluciones)
  utils/        formato (Bs.), validaciones, totales, horarios de entrega
  styles/       theme.js (tokens del diseño) y GlobalStyle
  components/
    ui/         piezas genéricas: Button, Form, Feedback, Layout, Overlay, Navigation…
    layout/     Header, Footer, MiniCart y los 3 layouts (tienda, acceso, checkout)
    product/ catalog/ order/ payment/ zone/ auth/ account/ info/ guards/
  pages/        una carpeta por área; cada página se carga en diferido (lazy)
  router/       routes.jsx
```

### Convenciones

- Unidades en `rem` (16 px = 1 rem). Colores, radios y sombras salen de `theme` y no se escriben a mano.
- Íconos solo de `lucide-react`.
- Rutas siempre con `ROUTES.x` (`constants/routes.js`).
- Las páginas no llaman a `fetch`: usan `services/*`.
- Los filtros del catálogo viven en la URL (`useCatalogFilters`), así se pueden compartir y sirven con atrás/adelante.
- Alias `@` → `src`.

## Sucursal

Al entrar se pide la ubicación y se elige la sucursal más cercana (`StoreBootstrap`, `branchStore`).
Si el cliente no da permiso queda la primera; puede cambiarla desde la barra superior.
Todas las consultas del catálogo envían `?branch=<id>`: el stock, el envío y el retiro son de esa sucursal.
Los datos de contacto y horario de las pantallas salen de `useStoreInfo()` (sucursal + datos generales).

## API que espera el frontend

Todas bajo `VITE_API_URL`, en JSON, con `Authorization: Bearer <token>` cuando hay sesión. Los errores deben responder `{ message }`, que se muestra tal cual al cliente.

| Método | Ruta | Notas |
| --- | --- | --- |
| GET | `/store/settings` | datos generales + `branches` (sucursales que venden online) |
| GET | `/store/branches/nearest` | `?lat=&lng=` → `{ branch, distanceKm, delivers }` |
| GET | `/store/categories` | las **marcas** con productos publicados (la categoría de la tienda es la marca; el filtro `type` es la línea) |
| GET | `/store/home` | `{ bestSellers }` |
| GET | `/store/products` | filtros: `category` (slug de la marca), `type` (línea), `brand`, `q, min, max, inStock, onSale, delivery, sort, page, pageSize` y facetas → `{ items, total, categoryTotal, page, pageCount, facets }` |
| GET | `/store/products/:slug` | `{ product, related }` |
| GET | `/store/products/by-slugs` | `?slugs=a,b` (carrito y favoritos) |
| GET | `/store/suggestions` | `?q=` → `{ terms, categories, products, total }` |
| POST | `/store/products/:slug/stock-alert` | `{ email }` |
| POST | `/store/contact` | formulario de contacto → `{ ticket }` |
| POST | `/store/auth/login` · `/register` | → `{ token, user }` |
| POST | `/store/auth/recover` · `/reset` | `reset` recibe `{ token, password }` |
| GET | `/store/auth/google` | flujo OAuth; vuelve a `/ingresar?token=…` |
| GET · PUT | `/store/me` | perfil |
| PUT | `/store/me/password` | `{ current, next }` |
| CRUD | `/store/me/addresses` · `/store/me/billing` | más `POST /:id/main` para marcar la principal |
| GET · DELETE | `/store/me/devices[/:id]` | `id = others` cierra las demás sesiones |
| GET · PATCH | `/store/me/notifications` | `{ id, on }` |
| POST | `/store/me/delete-request` | |
| POST | `/store/coupons/validate` | `{ code, subtotal }` |
| GET · POST | `/store/orders` | crear: `{ items, shipping, discount, coupon, contact, delivery, billing }` |
| GET | `/store/orders/:code` | también para invitados (enlace del correo) |
| POST | `/store/orders/:code/qr` | → `{ reference, createdAt, expiresAt, image }` |
| GET | `/store/orders/:code/payment` | `{ status: waiting \| paid \| expired \| failed \| none, order, payment }`; la página lo consulta cada 3 s |
| POST | `/store/orders/:code/cancel` | solo con pago pendiente |

Un pedido puede traer `invoiceUrl` (PDF de la factura) y `delivery.driver`; si vienen, se muestran.

## Pendiente antes de producción

- Revisar con asesoría legal los textos de `src/content/` y los datos de la empresa en `constants/store.js` (NIT, dirección, teléfonos): hoy son los del diseño.
- Con el backend real, el QR llega como imagen (`payment.image`). Sin ella se dibuja un QR de ejemplo que no sirve para pagar.
