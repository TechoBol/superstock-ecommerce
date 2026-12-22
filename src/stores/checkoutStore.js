import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

/**
 * Datos que se llenan en los 3 pasos del checkout. Vive en sessionStorage:
 * si cierras la pestaña se olvida, pero sobrevive a un recargo.
 */
const initial = {
  contact: { name: "", phone: "" },
  addressId: null,          // dirección guardada elegida
  newAddress: { street: "", zone: "", reference: "", alias: "", save: true },
  slot: null,               // { date, from, to }
  pickup: { name: "", ci: "" },
  billingChoice: null,      // id de perfil guardado | "new" | "none"
  billing: { docType: "NIT", number: "", complement: "", name: "", email: "", save: true },
};

export const useCheckoutStore = create()(
  persist(
    (set) => ({
      ...initial,
      update: (changes) => set(changes),
      updateIn: (key, changes) => set((s) => ({ [key]: { ...s[key], ...changes } })),
      reset: () => set(initial),
    }),
    { name: "ss-checkout", storage: createJSONStorage(() => sessionStorage) },
  ),
);
