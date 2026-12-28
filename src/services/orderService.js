import { api } from "@/api/client";
import { mocked } from "@/api/config";
import * as mock from "@/mocks/api/orders";

export const listOrders = () => (mocked("orders") ? mock.listOrders() : api.get("/store/orders"));
export const getOrder = (code) => (mocked("orders") ? mock.getOrder(code) : api.get(`/store/orders/${code}`));
export const createOrder = (data) => (mocked("orders") ? mock.createOrder(data) : api.post("/store/orders", data));
export const cancelOrder = (code) => (mocked("orders") ? mock.cancelOrder(code) : api.post(`/store/orders/${code}/cancel`));

/** Genera un QR nuevo por el monto exacto del pedido (vence en QR_TTL_MINUTES). */
export const createQr = (code) => (mocked("orders") ? mock.createQr(code) : api.post(`/store/orders/${code}/qr`));

/** status: "waiting" | "paid" | "expired" | "failed" | "none" */
export const getPaymentStatus = (code) =>
  mocked("orders") ? mock.getPaymentStatus(code) : api.get(`/store/orders/${code}/payment`);

/** Devuelve { code, label, amount? , percent? } o lanza ApiError si no vale. */
export const validateCoupon = (code, subtotal) => api.post("/store/coupons/validate", { code, subtotal });
