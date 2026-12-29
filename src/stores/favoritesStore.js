import { create } from "zustand";
import { persist } from "zustand/middleware";
import { api } from "@/api/client";
import { mocked } from "@/api/config";
import { useAuthStore } from "@/stores/authStore";

/**
 * Favoritos. Cada uno guarda cuándo se guardó y a qué precio, para avisar
 * "bajó de precio". Sin sesión viven solo en este navegador; con sesión se
 * guardan también en la cuenta (/store/me/favorites) y aparecen en cualquier
 * dispositivo. Al iniciar sesión, los del navegador se suman a los de la cuenta.
 */

const synced = () => !mocked("account") && Boolean(useAuthStore.getState().token);

export const useFavoritesStore = create()(
  persist(
    (set, get) => ({
      items: [], // [{ slug, savedAt, price }]
      owner: null, // id del cliente dueño de esta lista (null = favoritos de invitado)
      toggle: (product) => {
        const before = get().items;
        const had = before.some((i) => i.slug === product.slug);
        const item = { slug: product.slug, savedAt: new Date().toISOString(), price: product.price };
        set({ items: had ? before.filter((i) => i.slug !== product.slug) : [item, ...before] });
        if (!synced()) return;
        const req = had ? api.delete(`/store/me/favorites/${encodeURIComponent(product.slug)}`) : api.post("/store/me/favorites", { items: [item] });
        // si el backend falla, se deshace para no mostrar algo que no quedó guardado
        req.catch(() => set({ items: before }));
      },
      remove: (slug) => {
        const before = get().items;
        set({ items: before.filter((i) => i.slug !== slug) });
        if (synced()) api.delete(`/store/me/favorites/${encodeURIComponent(slug)}`).catch(() => set({ items: before }));
      },
      replaceAll: (items, owner) => set({ items, owner }),
      clear: () => set({ items: [], owner: null }),
    }),
    { name: "ss-favorites", partialize: (s) => ({ items: s.items, owner: s.owner }) },
  ),
);

export const useIsFavorite = (slug) => useFavoritesStore((s) => s.items.some((i) => i.slug === slug));

/**
 * Con sesión: trae la lista de la cuenta (la de todos los dispositivos). Solo
 * cuando la lista del navegador es de invitado (recién inició sesión) se suman
 * esos favoritos a la cuenta; si no, uno borrado en otro dispositivo volvería.
 */
export const syncFavorites = async () => {
  if (!synced()) return;
  const userId = useAuthStore.getState().user?.id ?? null;
  const { items, owner } = useFavoritesStore.getState();
  const guest = owner !== userId;
  const list = guest && items.length ? await api.post("/store/me/favorites", { items }) : await api.get("/store/me/favorites");
  if (useAuthStore.getState().token) useFavoritesStore.getState().replaceAll(list, userId);
};

// Si la sesión se cierra sola (venció), lo que quede en el navegador pasa a ser de invitado
useAuthStore.subscribe((state, prev) => {
  if (prev.token && !state.token && useFavoritesStore.getState().owner !== null) {
    useFavoritesStore.setState({ owner: null });
  }
});
