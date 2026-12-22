import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { getProductsBySlugs } from "@/services/catalogService";
import { toCartLine, useCartStore } from "@/stores/cartStore";
import { notify } from "@/stores/uiStore";
import { ROUTES } from "@/constants/routes";

/** "Volver a comprar": pone en el carrito lo del pedido, con precio y stock de hoy. */
export function useReorder() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const reorder = async (order) => {
    setLoading(true);
    try {
      const products = await getProductsBySlugs([...new Set(order.items.map((i) => i.slug))]);
      const { add } = useCartStore.getState();
      let missing = 0;
      order.items.forEach((item) => {
        const p = products.find((x) => x.slug === item.slug);
        if (!p || p.stock <= 0) { missing++; return; }
        const variant = p.variants?.find((v) => v.name === item.variant) ?? p.variants?.[0] ?? null;
        add(toCartLine(p, variant, Math.min(item.qty, p.stock)));
      });
      if (missing) notify(`${missing} ${missing === 1 ? "producto ya no está disponible" : "productos ya no están disponibles"}.`);
      navigate(ROUTES.cart);
    } catch (err) {
      notify(err.message, "danger");
    } finally {
      setLoading(false);
    }
  };

  return { reorder, loading };
}
