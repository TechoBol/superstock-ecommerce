import { create } from "zustand";
import { persist } from "zustand/middleware";
import { themes } from "@/styles/theme";
import { haloReveal, originFromEvent } from "@/utils/halo";

/**
 * Modo de color de la tienda (se guarda en este navegador).
 *
 * - preference: lo que eligió el cliente ("light" | "dark" | "system").
 * - mode: el modo aplicado ("light" | "dark"). Con "system" sigue al sistema.
 *
 * El cambio usa el mismo halo que el panel: el modo nuevo entra recortado por
 * un círculo con borde de olas y una membrana de puntos de luz encima.
 * index.html aplica el modo guardado antes de cargar React (sin destello).
 */
export const THEME_STORAGE_KEY = "ss-theme";

const media = () => (typeof window !== "undefined" && window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null);
const resolve = (preference) => (preference === "system" ? (media()?.matches ? "dark" : "light") : preference);

const applyToDocument = (mode) => {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  root.dataset.theme = mode;
  root.style.colorScheme = mode;
  root.style.backgroundColor = themes[mode].colors.bg;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", themes[mode].colors.inkBg);
};

export { originFromEvent };

/** Cambia el modo con el halo; sin soporte o con "reducir movimiento", fundido suave de colores. */
const runThemeChange = (apply, origin) =>
  haloReveal(apply, {
    origin,
    colors: () => themes[document.documentElement.dataset.theme || "light"].halo,
    onFallback: () => {
      const root = document.documentElement;
      root.classList.add("theme-transition");
      window.setTimeout(() => root.classList.remove("theme-transition"), 320);
    },
  });

export const useThemeStore = create()(
  persist(
    (set, get) => ({
      preference: "light",
      mode: "light",
      setPreference: (preference, origin) => {
        const mode = resolve(preference);
        const apply = () => {
          applyToDocument(mode);
          set({ preference, mode });
        };
        if (mode === get().mode) apply();
        else runThemeChange(apply, origin);
      },
      toggle: (origin) => get().setPreference(get().mode === "dark" ? "light" : "dark", origin),
    }),
    {
      name: THEME_STORAGE_KEY,
      partialize: (s) => ({ preference: s.preference }),
      merge: (persisted, current) => {
        const preference = persisted?.preference ?? current.preference;
        return { ...current, preference, mode: resolve(preference) };
      },
      onRehydrateStorage: () => (state) => {
        if (state) applyToDocument(state.mode);
      },
    },
  ),
);

// "Automático": si el sistema cambia, la tienda también
media()?.addEventListener?.("change", () => {
  const { preference, setPreference } = useThemeStore.getState();
  if (preference === "system") setPreference("system");
});
