import { STORE } from "@/constants/store";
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
 */
export const cartTotals = (items, { method = "home", coupon = null, zoneCovered = true } = {}) => {
  const subtotal = itemsSubtotal(items);
  const shipping = method === "home" && zoneCovered ? STORE.shippingCost : 0;
  const discount = couponDiscount(coupon, subtotal);
  return { units: itemsUnits(items), subtotal, shipping, discount, total: subtotal + shipping - discount };
};
