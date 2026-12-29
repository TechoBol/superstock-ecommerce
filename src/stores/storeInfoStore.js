import { create } from "zustand";
import { persist } from "zustand/middleware";

/**
 * Datos de la tienda que llegan del backend al abrir la página: datos
 * generales, sucursales y categorías. Se guardan para que la siguiente visita
 * pinte al instante mientras se actualizan.
 */
export const useStoreInfoStore = create()(
  persist(
    (set) => ({
      settings: null, // GET /store/settings (incluye branches)
      categories: null, // GET /store/categories
      setSettings: (settings) => set({ settings }),
      setCategories: (categories) => set({ categories }),
    }),
    // version: al subirla se descarta lo guardado (la v1 tenía datos de ejemplo)
    { name: "ss-store-info", version: 2, migrate: () => ({ settings: null, categories: null }) },
  ),
);
