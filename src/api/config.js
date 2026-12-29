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
 * Todo sale del backend. Para trabajar sin backend, VITE_USE_MOCKS guarda en
 * el navegador las áreas indicadas (src/mocks, sin datos de ejemplo):
 *   VITE_USE_MOCKS=false   → todo del backend (por defecto)
 *   VITE_USE_MOCKS=orders  → solo los pedidos en el navegador
 *   VITE_USE_MOCKS=true    → cuentas y pedidos en el navegador
 * Áreas: auth, account, orders.
 */
const RAW = String(import.meta.env.VITE_USE_MOCKS ?? "false").trim().toLowerCase();
const AREAS = new Set(RAW.split(",").map((s) => s.trim()).filter(Boolean));

export const mocked = (area) => RAW === "true" || (RAW !== "false" && AREAS.has(area));
