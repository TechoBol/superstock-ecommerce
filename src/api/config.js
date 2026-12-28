const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1"]);

/**
 * En desarrollo, si el .env apunta a localhost pero abres la tienda desde otra
 * dirección (IP de la red o de la VPN), se usa esa misma dirección para el
 * backend: el navegador bloquea que una página abierta por IP llame a localhost.
 */
const resolveApiUrl = (raw) => {
  if (!raw || !import.meta.env.DEV || typeof window === "undefined") return raw ?? "";
  try {
    const url = new URL(raw);
    const page = window.location.hostname;
    if (LOCAL_HOSTS.has(url.hostname) && !LOCAL_HOSTS.has(page)) url.hostname = page;
    return url.toString().replace(/\/$/, "");
  } catch {
    return raw;
  }
};

export const API_URL = resolveApiUrl(import.meta.env.VITE_API_URL);

/**
 * El catálogo, las sucursales, las categorías y la configuración salen SIEMPRE
 * del backend. Cuentas y pedidos todavía no tienen rutas en el backend
 * (fase 2): mientras tanto se guardan en el navegador (src/mocks, vacío, sin
 * datos de ejemplo).
 *   VITE_USE_MOCKS=true   → cuentas y pedidos en el navegador (por defecto)
 *   VITE_USE_MOCKS=false  → todo del backend
 *   VITE_USE_MOCKS=auth,account → solo esas áreas en el navegador
 * Áreas: auth, account, orders.
 */
const RAW = String(import.meta.env.VITE_USE_MOCKS ?? "true").trim().toLowerCase();
const AREAS = new Set(RAW.split(",").map((s) => s.trim()).filter(Boolean));

export const mocked = (area) => RAW === "true" || (RAW !== "false" && AREAS.has(area));
