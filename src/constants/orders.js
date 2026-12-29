/** Estados de pedido: texto y tono de la etiqueta (components/ui/Badge). */
export const ORDER_STATUS = {
  pending_payment: { label: "Pago pendiente", tone: "warning" },
  payment_review: { label: "Pago en revisión", tone: "warning" }, // el banco cobró pero falta registrarlo
  paid: { label: "Pagado", tone: "success" },
  preparing: { label: "Preparando", tone: "info" },
  ready: { label: "Listo para retirar", tone: "info" },
  shipping: { label: "En camino", tone: "info" },
  delivered: { label: "Entregado", tone: "success" },
  picked_up: { label: "Retirado en tienda", tone: "success" },
  cancelled: { label: "Cancelado", tone: "muted" },
};

export const ORDER_FILTERS = [
  { id: "all", label: "Todos", match: () => true },
  { id: "active", label: "En curso", match: (o) => ["pending_payment", "payment_review", "paid", "preparing", "ready", "shipping"].includes(o.status) },
  { id: "done", label: "Entregados", match: (o) => ["delivered", "picked_up"].includes(o.status) },
  { id: "cancelled", label: "Cancelados", match: (o) => o.status === "cancelled" },
];

/** Minutos que vale un QR antes de vencer. */
export const QR_TTL_MINUTES = 10;
