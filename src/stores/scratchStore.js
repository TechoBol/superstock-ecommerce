import { create } from "zustand";
import { persist } from "zustand/middleware";

/**
 * Raspa y gana, recordado por navegador (todavía no hay cuentas).
 *  - cardId: la campaña vigente que vio este navegador
 *  - status: "unseen" (aún no se mostró) · "pending" (la vio y no la raspó)
 *            · "revealed" (ya la raspó: coupon trae el código)
 *  - open: la tarjeta está abierta (no se guarda)
 */
export const useScratchStore = create()(
  persist(
    (set) => ({
      cardId: null,
      status: "unseen",
      coupon: null,
      ticketHidden: false,
      open: false,
      // Campaña nueva (o distinta a la guardada): empieza de cero
      syncCard: (cardId) =>
        set((s) => (s.cardId === cardId ? {} : { cardId, status: "unseen", coupon: null, ticketHidden: false })),
      clear: () => set({ cardId: null, status: "unseen", coupon: null, ticketHidden: false, open: false }),
      show: () => set((s) => ({ open: true, status: s.status === "unseen" ? "pending" : s.status })),
      close: () => set({ open: false }),
      reveal: (coupon) => set({ status: "revealed", coupon, ticketHidden: false }),
      hideTicket: () => set({ ticketHidden: true }),
    }),
    {
      name: "ss-scratch",
      partialize: ({ cardId, status, coupon, ticketHidden }) => ({ cardId, status, coupon, ticketHidden }),
    },
  ),
);
