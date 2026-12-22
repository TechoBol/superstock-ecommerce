import { create } from "zustand";
import { persist } from "zustand/middleware";

/** Zona de entrega elegida (barra superior: "Entregar en: Cercado"). */
export const useZoneStore = create()(
  persist(
    (set) => ({
      zone: { id: "cercado", name: "Cercado", covered: true },
      setZone: (zone) => set({ zone }),
    }),
    { name: "ss-zone" },
  ),
);
