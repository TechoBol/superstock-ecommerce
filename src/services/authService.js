import { api } from "@/api/client";
import { API_URL, USE_MOCKS } from "@/api/config";
import * as mock from "@/mocks/api/auth";

export const login = (credentials) =>
  USE_MOCKS ? mock.login(credentials) : api.post("/store/auth/login", credentials);

export const register = (data) => (USE_MOCKS ? mock.register(data) : api.post("/store/auth/register", data));

export const requestRecovery = (email) =>
  USE_MOCKS ? mock.requestRecovery(email) : api.post("/store/auth/recover", { email });

/** token = el que llega en el enlace del correo (?token=...) */
export const resetPassword = (data) => (USE_MOCKS ? mock.resetPassword(data) : api.post("/store/auth/reset", data));

/**
 * "Continuar con Google": el backend hace el flujo OAuth y vuelve a /ingresar?token=…
 * Con mocks no hay backend, así que devuelve false para que la página avise.
 */
export const startGoogleLogin = () => {
  if (USE_MOCKS) return false;
  window.location.href = `${API_URL}/store/auth/google?redirect=${encodeURIComponent(`${window.location.origin}/ingresar`)}`;
  return true;
};

/** GET /store/me  (completar la sesión cuando se vuelve de Google con un token) */
export const getMe = (token) => (USE_MOCKS ? Promise.reject(new Error("Sin backend")) : api.get("/store/me", { token }));
