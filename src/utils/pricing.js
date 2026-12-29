import { itemsSubtotal, itemsUnits } from "./orders";

/** Descuento de un cupón sobre el subtotal. */
export const couponDiscount = (coupon, subtotal) => {
  if (!coupon) return 0;
  if (coupon.percent) return Math.round((subtotal * coupon.percent) / 100);
  return Math.min(coupon.amount ?? 0, subtotal);
};

/**
 * Totales del carrito/checkout en un solo lugar.
 * items: solo los que se cobran (en stock) · method: "home" | "pickup"
 * shippingCost: según la distancia (useStoreInfo().shippingCost); null si aún no
 * sabemos dónde está el cliente → shippingPending y el envío no se suma todavía.
 */
export const cartTotals = (items, { method = "home", coupon = null, zoneCovered = true, shippingCost = null } = {}) => {
  const subtotal = itemsSubtotal(items);
  const home = method === "home" && zoneCovered;
  const shipping = home ? shippingCost ?? 0 : 0;
  const discount = couponDiscount(coupon, subtotal);
  return {
    units: itemsUnits(items),
    subtotal,
    shipping,
    shippingPending: home && shippingCost == null,
    discount,
    total: subtotal + shipping - discount,
  };
};
