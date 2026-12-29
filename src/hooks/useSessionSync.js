import { useEffect } from "react";
import { mocked } from "@/api/config";
import { getMe } from "@/services/authService";
import { useAuthStore } from "@/stores/authStore";
import { syncFavorites } from "@/stores/favoritesStore";

/**
 * Al abrir la tienda con sesión: trae los datos frescos del cliente (p. ej. si
 * verificó el correo en otra pestaña) y sincroniza los favoritos con la cuenta. Si la sesión venció, el cliente de la
 * API recibe 401 y la cierra solo. Las sesiones de prueba ("mock-…") de cuando
 * las cuentas vivían en el navegador se cierran.
 */
export function useSessionSync() {
  const token = useAuthStore((s) => s.token);
  useEffect(() => {
    if (!token || mocked("auth")) return;
    if (token.startsWith("mock-")) {
      useAuthStore.getState().logout();
      return;
    }
    getMe()
      .then((user) => {
        if (useAuthStore.getState().token === token) useAuthStore.getState().setUser(user);
      })
      .catch(() => {});
    syncFavorites().catch(() => {});
  }, [token]);
}
