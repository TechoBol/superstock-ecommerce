import { api } from "@/api/client";
import { API_URL, mocked } from "@/api/config";
import * as mock from "@/mocks/api/auth";
import { useAuthStore } from "@/stores/authStore";
import { useFavoritesStore } from "@/stores/favoritesStore";

export const login = (credentials) =>
  mocked("auth") ? mock.login(credentials) : api.post("/store/auth/login", credentials);

/** "Cerrar sesión": en el navegador y en el backend (si el backend falla da igual). */
export const signOut = () => {
  const { token, logout } = useAuthStore.getState();
  logout();
  if (!mocked("auth")) useFavoritesStore.getState().clear(); // siguen guardados en la cuenta
  if (!mocked("auth") && token) api.post("/store/auth/logout", undefined, { token }).catch(() => {});
};

export const register = (data) => (mocked("auth") ? mock.register(data) : api.post("/store/auth/register", data));

export const requestRecovery = (email) =>
  mocked("auth") ? mock.requestRecovery(email) : api.post("/store/auth/recover", { email });

/** token = el que llega en el enlace del correo (?token=...) */
export const resetPassword = (data) => (mocked("auth") ? mock.resetPassword(data) : api.post("/store/auth/reset", data));

/**
 * "Continuar con Google": el backend hace el flujo OAuth y vuelve a
 * /ingresar?google=<código de un uso> (o ?google_error=…). El código se cambia
 * por la sesión con exchangeGoogleCode: el token nunca viaja en la URL.
 * Con mocks no hay backend, así que devuelve false para que la página avise.
 */
export const startGoogleLogin = () => {
  if (mocked("auth")) return false;
  window.location.href = `${API_URL}/store/auth/google?redirect=${encodeURIComponent(`${window.location.origin}/ingresar`)}`;
  return true;
};

export const exchangeGoogleCode = (code) => api.post("/store/auth/google/exchange", { code });

/** GET /store/me → datos frescos del cliente (p. ej. si ya verificó el correo) */
export const getMe = (token) => (mocked("auth") ? Promise.reject(new Error("Sin backend")) : api.get("/store/me", { token }));

/** Enlace del correo de verificación (/verificar-correo?token=…) */
export const verifyEmail = (token) => api.post("/store/auth/verify", { token });

/** Reenvía el correo de verificación al cliente con sesión */
export const resendVerification = () => (mocked("auth") ? Promise.resolve({ ok: true }) : api.post("/store/me/verify-email"));

/** Enlace del correo de "eliminar mi cuenta" (/eliminar-cuenta?token=…) */
export const confirmAccountDeletion = (token) => api.post("/store/auth/delete-confirm", { token });
