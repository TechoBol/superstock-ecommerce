import { useCallback } from "react";
import { toCartLine, useCartStore } from "@/stores/cartStore";
import { useUiStore } from "@/stores/uiStore";

/** Agregar al carrito desde cualquier tarjeta: guarda la línea y abre el mini carrito. */
export function useCartActions() {
  const add = useCartStore((s) => s.add);
  const openMiniCart = useUiStore((s) => s.openMiniCart);

  const addToCart = useCallback(
    (product, { variant, qty = 1, silent = false } = {}) => {
      const line = toCartLine(product, variant, qty);
      add(line);
      if (!silent) openMiniCart({ ...line, qty });
      return line;
    },
    [add, openMiniCart],
  );

  return { addToCart };
}
