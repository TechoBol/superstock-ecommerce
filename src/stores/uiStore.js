import { create } from "zustand";

/** Estado de interfaz que comparten varias pantallas (no se guarda). */
export const useUiStore = create((set) => ({
  miniCart: null,          // línea recién agregada → abre el mini carrito
  toast: null,             // { id, message, tone }
  branchPicker: false,     // ventana "¿Desde qué sucursal compras?"
  openMiniCart: (line) => set({ miniCart: line }),
  closeMiniCart: () => set({ miniCart: null }),
  showToast: (message, tone = "success") => set({ toast: { id: Date.now(), message, tone } }),
  hideToast: () => set({ toast: null }),
  openBranchPicker: () => set({ branchPicker: true }),
  closeBranchPicker: () => set({ branchPicker: false }),
}));

/** Para usar fuera de componentes: notify("Guardado") */
export const notify = (message, tone) => useUiStore.getState().showToast(message, tone);
