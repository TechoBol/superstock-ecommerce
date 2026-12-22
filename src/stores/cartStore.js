import { create } from "zustand";
import { persist } from "zustand/middleware";
import { itemsSubtotal, itemsUnits } from "@/utils/orders";

/**
 * Carrito. Cada línea guarda una copia del producto (nombre, precio, foto)
 * para mostrarse sin pedir el catálogo; el backend recalcula precios al crear el pedido.
 * key = slug + variante, así el mismo producto con otra variante es otra línea.
 */
const lineKey = (slug, variantId) => (variantId ? `${slug}:${variantId}` : slug);

export const toCartLine = (product, variant, qty = 1) => ({
  key: lineKey(product.slug, variant?.id),
  slug: product.slug,
  name: product.name,
  variant: variant?.name ?? null,
  variantId: variant?.id ?? null,
  price: variant?.price ?? product.price,
  oldPrice: variant ? null : product.oldPrice,
  imageLabel: product.imageLabel,
  image: product.image,
  stock: product.stock,
  heavy: product.heavy,
  qty: Math.min(qty, product.stock || qty),
});

export const useCartStore = create()(
  persist(
    (set, get) => ({
      items: [],
      deliveryMethod: "home", // "home" | "pickup"
      coupon: null,

      add: (line) =>
        set((s) => {
          const existing = s.items.find((i) => i.key === line.key);
          if (!existing) return { items: [...s.items, line] };
          const qty = Math.min(existing.qty + line.qty, line.stock || Infinity);
          return { items: s.items.map((i) => (i.key === line.key ? { ...i, qty } : i)) };
        }),
      setQty: (key, qty) =>
        set((s) => ({
          items: s.items.map((i) => (i.key === key ? { ...i, qty: Math.max(1, Math.min(qty, i.stock || qty)) } : i)),
        })),
      remove: (key) => set((s) => ({ items: s.items.filter((i) => i.key !== key) })),
      clear: () => set({ items: [], coupon: null }),
      setDeliveryMethod: (deliveryMethod) => set({ deliveryMethod }),
      setCoupon: (coupon) => set({ coupon }),

      units: () => itemsUnits(get().items),
      subtotal: () => itemsSubtotal(get().items),
    }),
    { name: "ss-cart", partialize: ({ items, deliveryMethod, coupon }) => ({ items, deliveryMethod, coupon }) },
  ),
);

/** Productos en stock (los agotados se muestran pero no se cobran). */
export const payableItems = (items) => items.filter((i) => i.stock > 0);
