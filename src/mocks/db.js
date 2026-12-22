import { ADDRESSES, BILLING_PROFILES, DEMO_PASSWORD, DEMO_USER, DEVICES, NOTIFICATION_PREFS } from "./account";
import { ORDERS } from "./orders";

/**
 * "Base de datos" de los mocks: se guarda en localStorage para que los pedidos,
 * direcciones, etc. que crees al probar sigan ahí al recargar.
 * Para empezar de cero: localStorage.removeItem("ss-mock-db")
 */
const KEY = "ss-mock-db";

const seed = () => ({
  users: [{ ...DEMO_USER, password: DEMO_PASSWORD }],
  addresses: { [DEMO_USER.id]: ADDRESSES },
  billing: { [DEMO_USER.id]: BILLING_PROFILES },
  devices: { [DEMO_USER.id]: DEVICES },
  notifications: { [DEMO_USER.id]: NOTIFICATION_PREFS },
  orders: { [DEMO_USER.id]: ORDERS },
  guestOrders: [],
  payments: {},
  stockAlerts: [],
  nextOrder: 10434,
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
