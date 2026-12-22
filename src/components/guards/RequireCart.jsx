import { Navigate, Outlet } from "react-router-dom";
import { payableItems, useCartStore } from "@/stores/cartStore";
import { ROUTES } from "@/constants/routes";

/** Checkout: sin productos para pagar vuelve al carrito. */
export function RequireCart() {
  const items = useCartStore((s) => s.items);
  return payableItems(items).length ? <Outlet /> : <Navigate to={ROUTES.cart} replace />;
}
