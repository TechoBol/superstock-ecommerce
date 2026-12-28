/**
 * Cuentas y pedidos guardados en el navegador mientras el backend no tenga
 * esas rutas (fase 2). Empieza vacío: sin usuarios ni pedidos de ejemplo.
 */
const KEY = "ss-local-db";

const seed = () => ({
  users: [],
  addresses: {},
  billing: {},
  devices: {},
  notifications: {},
  orders: {},
  guestOrders: [],
  payments: {},
  stockAlerts: [],
  nextOrder: 1,
});

let cache;

export const db = () => {
  if (!cache) {
    try {
      cache = JSON.parse(localStorage.getItem(KEY)) ?? seed();
    } catch {
      cache = seed();
    }
  }
  return cache;
};

export const save = () => localStorage.setItem(KEY, JSON.stringify(cache));

/** Token de mentira: "mock-<id>". */
export const userIdFromToken = (token) => Number(String(token ?? "").replace("mock-", "")) || null;
