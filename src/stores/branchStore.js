import { create } from "zustand";
import { persist } from "zustand/middleware";

/**
 * Sucursal desde la que compra el cliente. Al entrar se elige sola la más
 * cercana a su ubicación (source "gps"); si no da permiso, la primera
 * habilitada ("default") hasta que elija otra a mano ("manual").
 * De ella salen el stock, el retiro y los datos de contacto. La ubicación del
 * cliente (coords) se guarda para calcular el costo de envío a la sucursal
 * elegida, aunque la cambie a mano.
 */
export const useBranchStore = create()(
  persist(
    (set) => ({
      branchId: null,
      source: null, // "gps" | "manual" | "default"
      coords: null, // { lat, lng } del cliente, si dio permiso
      setNearest: (branchId, coords) => set({ branchId, source: "gps", coords }),
      choose: (branchId) => set({ branchId, source: "manual" }),
      setDefault: (branchId) => set({ branchId, source: "default" }),
    }),
    // version 3: el envío ya no se guarda por sucursal (se calcula con coords)
    {
      name: "ss-branch",
      version: 3,
      migrate: (old, version) => (version === 2 && old ? { branchId: old.branchId ?? null, source: old.source ?? null, coords: null } : {}),
    },
  ),
);

/** Para los services: la sucursal actual sin suscribirse. */
export const currentBranchId = () => useBranchStore.getState().branchId;
