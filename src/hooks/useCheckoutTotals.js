import { payableItems, useCartStore } from "@/stores/cartStore";
import { useZoneStore } from "@/stores/zoneStore";
import { cartTotals } from "@/utils/pricing";

/** Lo que se va a cobrar en el checkout: líneas en stock + totales con envío y cupón. */
export function useCheckoutTotals() {
  const items = useCartStore((s) => s.items);
  const deliveryMethod = useCartStore((s) => s.deliveryMethod);
  const coupon = useCartStore((s) => s.coupon);
  const zone = useZoneStore((s) => s.zone);
  const payable = payableItems(items);
  const zoneCovered = zone?.covered !== false;
  const method = zoneCovered ? deliveryMethod : "pickup";
  return {
    items: payable,
    method,
    coupon,
    zone,
    zoneCovered,
    heavy: payable.some((i) => i.heavy),
    totals: cartTotals(payable, { method, coupon, zoneCovered }),
  };
}
