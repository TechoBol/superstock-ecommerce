import { api } from "@/api/client";
import { API_URL, mocked } from "@/api/config";
import * as mock from "@/mocks/api/auth";

export const login = (credentials) =>
  mocked("auth") ? mock.login(credentials) : api.post("/store/auth/login", credentials);

export const register = (data) => (mocked("auth") ? mock.register(data) : api.post("/store/auth/register", data));

export const requestRecovery = (email) =>
  mocked("auth") ? mock.requestRecovery(email) : api.post("/store/auth/recover", { email });

/** token = el que llega en el enlace del correo (?token=...) */
export const resetPassword = (data) => (mocked("auth") ? mock.resetPassword(data) : api.post("/store/auth/reset", data));

/**
 * "Continuar con Google": el backend hace el flujo OAuth y vuelve a /ingresar?token=…
 * Con mocks no hay backend, así que devuelve false para que la página avise.
 */
export const startGoogleLogin = () => {
  if (mocked("auth")) return false;
  window.location.href = `${API_URL}/store/auth/google?redirect=${encodeURIComponent(`${window.location.origin}/ingresar`)}`;
  return true;
};

/** GET /store/me  (completar la sesión cuando se vuelve de Google con un token) */
export const getMe = (token) => (mocked("auth") ? Promise.reject(new Error("Sin backend")) : api.get("/store/me", { token }));
