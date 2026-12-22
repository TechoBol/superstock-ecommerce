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
| `VITE_USE_MOCKS` | `true` (por defecto) usa datos de ejemplo en el navegador; `false` llama al backend |
| `VITE_MAINTENANCE_UNTIL` | Opcional. Hora ISO de regreso que muestra `/mantenimiento` con cuenta regresiva |

### Modo demo (mocks)

- Cuenta: `carla.rojas@correo.com` / `Superstock1`
- Los datos se guardan en `localStorage` (`ss-mock-db`). Para reiniciarlos, borra esa clave.
- El pago QR se confirma solo unos 15 s después de generar el QR. Cada QR vence a los 10 min.
- Cupones: `BIENVENIDO` (Bs. 50 desde Bs. 300) y `FINDEANO` (5 %).
- En "Revisa tu correo" aparece un enlace de demo para crear la nueva contraseña.

## Estructura

```
src/
  api/          client.js (único fetch: token, JSON, ApiError, logout en 401) y config.js
  services/     una función por endpoint; cada una elige mock o API según USE_MOCKS
  mocks/        datos de ejemplo + mocks/api/* (mismas firmas que los servicios)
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

## API que espera el frontend

Todas bajo `VITE_API_URL`, en JSON, con `Authorization: Bearer <token>` cuando hay sesión. Los errores deben responder `{ message }`, que se muestra tal cual al cliente.

| Método | Ruta | Notas |
| --- | --- | --- |
| GET | `/store/home` | `{ bestSellers }` |
| GET | `/store/products` | filtros: `category, q, min, max, inStock, onSale, delivery, sort, page, pageSize` y facetas → `{ items, total, categoryTotal, page, pageCount, facets }` |
| GET | `/store/products/:slug` | `{ product, related }` |
| GET | `/store/products/by-slugs` | `?slugs=a,b` (carrito y favoritos) |
| GET | `/store/suggestions` | `?q=` → `{ terms, categories, products, total }` |
| POST | `/store/products/:slug/stock-alert` | `{ email }` |
| GET | `/store/zones` | `[{ id, name, km, covered }]` |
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
- Reemplazar las fotos de ejemplo (`image: null`) por las reales y el mapa por uno embebido.
- Con el backend real, el QR llega como imagen (`payment.image`). Sin ella se dibuja un QR de ejemplo que no sirve para pagar.
