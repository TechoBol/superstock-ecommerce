import { useEffect, useState } from "react";
import { getProductsBySlugs } from "@/services/catalogService";
import { useCartStore } from "@/stores/cartStore";
import { formatBs } from "@/utils/format";

/**
 * Al abrir el carrito compara cada línea con el catálogo actual (precio y stock),
 * corrige lo que cambió y devuelve los avisos: "La plancha bajó de precio…".
 */
export function useCartSync() {
  const [changes, setChanges] = useState([]);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    const { items } = useCartStore.getState();
    if (!items.length) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setChecked(true);
      return;
    }
    let alive = true;
    getProductsBySlugs([...new Set(items.map((i) => i.slug))])
      .then((products) => {
        if (!alive) return;
        const notes = {};
        const updated = items.map((line) => {
          const p = products.find((x) => x.slug === line.slug);
          if (!p) return { ...line, stock: 0 };
          const v = p.variants?.find((x) => x.id === line.variantId);
          const price = v?.price ?? p.price;
          // Variantes del backend: cada una con su stock en la sucursal
          const stock = v?.stock ?? p.stock;
          const next = { ...line, price, oldPrice: line.variantId ? null : p.oldPrice, stock };
          if (price < line.price) notes[line.key] = { tone: "soft", text: `Bajó de ${formatBs(line.price)} a ${formatBs(price)}`, summary: `${line.name} bajó de precio a ${formatBs(price)}.` };
          if (price > line.price) notes[line.key] = { tone: "soft", text: `Subió de ${formatBs(line.price)} a ${formatBs(price)}`, summary: `${line.name} cambió de precio a ${formatBs(price)}.` };
          if (stock > 0 && line.qty > stock) {
            next.qty = stock;
            notes[line.key] = { tone: "dark", text: `Solo quedan ${stock}: ajustamos tu cantidad`, summary: `Solo quedan ${stock} de ${line.name}: ajustamos tu cantidad.` };
          }
          if (stock <= 0 && line.stock > 0) notes[line.key] = { tone: "muted", text: "Se agotó", summary: `${line.name} se agotó y no se cobra en tu total.` };
          return next;
        });
        useCartStore.setState({ items: updated });
        setChanges(notes);
        setChecked(true);
      })
      .catch(() => setChecked(true));
    return () => { alive = false; };
  }, []);

  return { changes, checked };
}
