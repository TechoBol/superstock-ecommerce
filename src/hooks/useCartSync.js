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
          const price = p.variants?.find((v) => v.id === line.variantId)?.price ?? p.price;
          const next = { ...line, price, oldPrice: line.variantId ? null : p.oldPrice, stock: p.stock };
          if (price < line.price) notes[line.key] = { tone: "soft", text: `Bajó de ${formatBs(line.price)} a ${formatBs(price)}`, summary: `${line.name} bajó de precio a ${formatBs(price)}.` };
          if (price > line.price) notes[line.key] = { tone: "soft", text: `Subió de ${formatBs(line.price)} a ${formatBs(price)}`, summary: `${line.name} cambió de precio a ${formatBs(price)}.` };
          if (p.stock > 0 && line.qty > p.stock) {
            next.qty = p.stock;
            notes[line.key] = { tone: "dark", text: `Solo quedan ${p.stock}: ajustamos tu cantidad`, summary: `Solo quedan ${p.stock} de ${line.name}: ajustamos tu cantidad.` };
          }
          if (p.stock <= 0 && line.stock > 0) notes[line.key] = { tone: "muted", text: "Se agotó", summary: `${line.name} se agotó y no se cobra en tu total.` };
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
