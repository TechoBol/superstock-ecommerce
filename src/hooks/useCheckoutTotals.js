import { payableItems, useCartStore } from "@/stores/cartStore";
import { useStoreInfo } from "@/hooks/useStoreInfo";
import { cartTotals } from "@/utils/pricing";

/** Lo que se va a cobrar en el checkout: líneas en stock + totales con envío y cupón. */
export function useCheckoutTotals() {
  const items = useCartStore((s) => s.items);
  const deliveryMethod = useCartStore((s) => s.deliveryMethod);
  const coupon = useCartStore((s) => s.coupon);
  const store = useStoreInfo();
  const payable = payableItems(items);
  const zoneCovered = store.delivers;
  const method = zoneCovered ? deliveryMethod : "pickup";
  return {
    items: payable,
    method,
    coupon,
    branch: store.branch,
    zoneCovered,
    heavy: payable.some((i) => i.heavy),
    totals: cartTotals(payable, { method, coupon, zoneCovered, shippingCost: store.shippingCost }),
  };
}
