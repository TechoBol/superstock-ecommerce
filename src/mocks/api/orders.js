import { db, save, userIdFromToken } from "../db";
import { ApiError } from "@/api/client";
import { useAuthStore } from "@/stores/authStore";
import { QR_TTL_MINUTES } from "@/constants/orders";
import { sleep } from "@/utils/sleep";

// En los mocks el banco "confirma" el pago solo, unos segundos después de generar el QR
const MOCK_PAY_AFTER_MS = 15000;

// Con cuentas en el backend el token ya no es "mock-<id>": se usa el id del cliente
const currentUserId = () => {
  const { token, user } = useAuthStore.getState();
  return userIdFromToken(token) ?? (token ? user?.id ?? null : null);
};

const allOrders = () => [...Object.values(db().orders).flat(), ...db().guestOrders];

const findOrder = (code) => {
  const order = allOrders().find((o) => o.code === code);
  if (!order) throw new ApiError("No encontramos ese pedido.", 404);
  return order;
};

/** GET /store/orders */
export async function listOrders() {
  await sleep();
  const id = currentUserId();
  if (!id) throw new ApiError("Inicia sesión para ver tus pedidos.", 401);
  return [...(db().orders[id] ?? [])].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

/** GET /store/orders/:code */
export async function getOrder(code) {
  await sleep();
  return findOrder(code);
}

/** POST /store/orders  → crea el pedido en "pago pendiente" */
export async function createOrder({ items, delivery, billing, contact, shipping }) {
  await sleep(500);
  const data = db();
  const order = {
    code: `SS-${data.nextOrder++}`,
    status: "pending_payment",
    createdAt: new Date().toISOString(),
    items,
    shipping,
    delivery,
    billing,
    contact,
  };
  const id = currentUserId();
  if (id) (data.orders[id] ??= []).push(order);
  else data.guestOrders.push(order);
  save();
  return order;
}

/** POST /store/orders/:code/qr  → nuevo QR por el monto exacto */
export async function createQr(code) {
  await sleep(400);
  const order = findOrder(code);
  if (order.status !== "pending_payment") throw new ApiError("Este pedido ya no está pendiente de pago.", 409);
  const now = Date.now();
  const payment = {
    reference: `PAY-${Math.random().toString(36).slice(2, 7).toUpperCase()}`,
    createdAt: now,
    expiresAt: now + QR_TTL_MINUTES * 60 * 1000,
    // El backend devuelve la imagen del QR del banco; el mock arma un texto para dibujarlo
    qrPayload: `SUPERSTOCK|${code}|${now}`,
  };
  db().payments[code] = payment;
  save();
  return payment;
}

/** POST /store/orders/:code/test-pay → pago simulado (solo pruebas) */
export async function testPay(code) {
  await sleep(500);
  const order = findOrder(code);
  if (order.status !== "pending_payment") throw new ApiError("Este pedido ya no está pendiente de pago.", 409);
  order.status = "paid";
  order.paidAt = new Date().toISOString();
  delete db().payments[code];
  save();
  return { ok: true, code, invoice: false };
}

/** GET /store/orders/:code/payment  → estado del pago (la página consulta cada pocos segundos) */
export async function getPaymentStatus(code) {
  await sleep(200);
  const order = findOrder(code);
  const payment = db().payments[code];
  if (order.status !== "pending_payment") return { status: "paid", order };
  if (!payment) return { status: "none", order };
  if (Date.now() > payment.expiresAt) return { status: "expired", order, payment };
  if (Date.now() - payment.createdAt > MOCK_PAY_AFTER_MS) {
    order.status = "paid";
    order.paidAt = new Date().toISOString();
    save();
    return { status: "paid", order };
  }
  return { status: "waiting", order, payment };
}

/** POST /store/orders/:code/cancel */
export async function cancelOrder(code) {
  await sleep(300);
  const order = findOrder(code);
  order.status = "cancelled";
  order.note = "Lo cancelaste antes de pagar. No se te cobró nada.";
  save();
  return order;
}

/** POST /store/coupons/validate — los cupones llegan en la fase 3; hasta entonces no hay ninguno. */
