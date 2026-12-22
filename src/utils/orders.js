export const itemsSubtotal = (items) => items.reduce((sum, i) => sum + i.qty * i.price, 0);
export const itemsUnits = (items) => items.reduce((sum, i) => sum + i.qty, 0);
export const orderTotal = (order) => itemsSubtotal(order.items) + (order.shipping ?? 0) - (order.discount ?? 0);

/** Totales de un pedido ya creado, con la misma forma que cartTotals (para TotalsTable). */
export const orderTotals = (order) => {
  const subtotal = itemsSubtotal(order.items);
  return { units: itemsUnits(order.items), subtotal, shipping: order.shipping ?? 0, discount: order.discount ?? 0, total: orderTotal(order) };
};

/** Hasta cuándo se guardan los productos de un pedido sin pagar: 23:59 del día en que se creó. */
export const reservedUntil = (order) => {
  const d = new Date(order.createdAt);
  d.setHours(23, 59, 0, 0);
  return d;
};

export const isToday = (date) => new Date(date).toDateString() === new Date().toDateString();
