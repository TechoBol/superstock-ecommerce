import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

/**
 * Datos que se llenan en los 3 pasos del checkout. Vive en sessionStorage:
 * si cierras la pestaña se olvida, pero sobrevive a un recargo.
 */
const initial = {
  contact: { name: "", phone: "", email: "" }, // email: solo invitados
  addressId: null,          // dirección guardada elegida
  newAddress: { street: "", zone: "", reference: "", alias: "", save: true },
  slot: null,               // ya no se usa: la hora de llegada la calcula el backend
  pickup: { name: "", ci: "" },
  billingChoice: null,      // id de perfil guardado | "new" (siempre con NIT/CI: no hay S/N)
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
