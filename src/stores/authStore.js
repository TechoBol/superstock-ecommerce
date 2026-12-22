import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

/**
 * "Mantener sesión iniciada": con remember la sesión va a localStorage (sobrevive
 * al cerrar el navegador); sin él, a sessionStorage (se borra al cerrar la pestaña).
 */
const sessionAwareStorage = {
  getItem: (key) => localStorage.getItem(key) ?? sessionStorage.getItem(key),
  setItem: (key, value) => {
    const remember = JSON.parse(value)?.state?.remember !== false;
    (remember ? localStorage : sessionStorage).setItem(key, value);
    (remember ? sessionStorage : localStorage).removeItem(key);
  },
  removeItem: (key) => {
    localStorage.removeItem(key);
    sessionStorage.removeItem(key);
  },
};

/** Sesión del cliente ("ss-auth"). */
export const useAuthStore = create()(
  persist(
    (set) => ({
      token: null,
      user: null,
      remember: true,
      setSession: ({ token, user }, remember = true) => set({ token, user, remember }),
      setUser: (user) => set({ user }),
      logout: () => set({ token: null, user: null, remember: true }),
    }),
    { name: "ss-auth", storage: createJSONStorage(() => sessionAwareStorage) },
  ),
);

export const useIsLoggedIn = () => useAuthStore((s) => Boolean(s.token));
