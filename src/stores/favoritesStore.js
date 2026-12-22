import { create } from "zustand";
import { persist } from "zustand/middleware";

/**
 * Favoritos. Cada uno guarda cuándo se guardó y a qué precio, para avisar
 * "bajó de precio". Sin sesión viven solo en este navegador; con sesión el
 * backend los sincroniza (PUT /store/me/favorites) cuando exista el API.
 */
export const useFavoritesStore = create()(
  persist(
    (set) => ({
      items: [], // [{ slug, savedAt, price }]
      toggle: (product) =>
        set((s) =>
          s.items.some((i) => i.slug === product.slug)
            ? { items: s.items.filter((i) => i.slug !== product.slug) }
            : { items: [{ slug: product.slug, savedAt: new Date().toISOString(), price: product.price }, ...s.items] },
        ),
      remove: (slug) => set((s) => ({ items: s.items.filter((i) => i.slug !== slug) })),
    }),
    { name: "ss-favorites" },
  ),
);

export const useIsFavorite = (slug) => useFavoritesStore((s) => s.items.some((i) => i.slug === slug));
