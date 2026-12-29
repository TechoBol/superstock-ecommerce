import { api } from "@/api/client";
import { API_URL, mocked } from "@/api/config";
import * as mock from "@/mocks/api/orders";

/**
 * Pedidos. Con sesión el backend reconoce al dueño; los invitados (y los
 * enlaces de los correos) usan la clave privada del pedido (?k=), que se
 * guarda en este navegador por código de pedido.
 */
const KEYS = "ss-order-keys";
const MAX_KEYS = 50;

const readKeys = () => {
  try {
    return JSON.parse(localStorage.getItem(KEYS) ?? "{}") ?? {};
  } catch {
    return {};
  }
};

export const rememberOrderKey = (code, key) => {
  if (!code || !key) return;
  const keys = readKeys();
  if (keys[code] === key) return;
  delete keys[code];
  const entries = [...Object.entries(keys), [code, key]].slice(-MAX_KEYS);
  try {
    localStorage.setItem(KEYS, JSON.stringify(Object.fromEntries(entries)));
  } catch {
    /* modo privado sin almacenamiento: queda el enlace del correo */
  }
};

/** Clave guardada del pedido (pedidos de invitado): también abre su canal en vivo */
export const orderKeyFor = (code) => readKeys()[code] ?? null;

const keyParams = (code) => {
  const k = readKeys()[code];
  return k ? { params: { k } } : undefined;
};

/** Forma del backend → la que usan las pantallas (factura con la URL del backend). */
const normalize = (order) => {
  if (!order?.code) return order;
  if (order.key) rememberOrderKey(order.code, order.key);
  const { key: _key, ...rest } = order;
  return { ...rest, invoiceUrl: order.invoiceUrl?.startsWith("/") ? `${API_URL}${order.invoiceUrl}` : order.invoiceUrl ?? null };
};

const withOrder = (res) => (res?.order ? { ...res, order: normalize(res.order) } : res);

export const listOrders = () => (mocked("orders") ? mock.listOrders() : api.get("/store/orders").then((list) => list.map(normalize)));
export const getOrder = (code) =>
  mocked("orders") ? mock.getOrder(code) : api.get(`/store/orders/${code}`, keyParams(code)).then(normalize);
export const createOrder = (data) => (mocked("orders") ? mock.createOrder(data) : api.post("/store/orders", data).then(normalize));
export const cancelOrder = (code) =>
  mocked("orders") ? mock.cancelOrder(code) : api.post(`/store/orders/${code}/cancel`, {}, keyParams(code)).then(normalize);

/** QR por el monto exacto del pedido (aparta los productos mientras está vigente). */
/** Solo pruebas (cuentas autorizadas en el servidor de pruebas): simula el pago sin QR */
export const testPay = (code) => (mocked("orders") ? mock.testPay(code) : api.post(`/store/orders/${code}/test-pay`, {}));
export const createQr = (code) => (mocked("orders") ? mock.createQr(code) : api.post(`/store/orders/${code}/qr`, {}, keyParams(code)));

/** status: "waiting" | "paid" | "expired" | "failed" | "none" */
export const getPaymentStatus = (code) =>
  mocked("orders") ? mock.getPaymentStatus(code) : api.get(`/store/orders/${code}/payment`, keyParams(code)).then(withOrder);

/** Devuelve { code, label, amount? , percent? } o lanza ApiError si no vale. */
export const validateCoupon = (code, subtotal) => api.post("/store/coupons/validate", { code, subtotal });
