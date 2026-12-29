import { API_URL } from "./config";
import { useAuthStore } from "@/stores/authStore";

/** Error de API con el status y el mensaje que devolvió el servidor. */
export class ApiError extends Error {
  constructor(message, status, data) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.data = data;
  }
}

const buildUrl = (path, params) => {
  const url = new URL(`${API_URL}${path}`, window.location.origin);
  Object.entries(params ?? {}).forEach(([key, value]) => {
    if (value === undefined || value === null || value === "") return;
    if (Array.isArray(value)) value.forEach((v) => url.searchParams.append(key, v));
    else url.searchParams.set(key, value);
  });
  return url.toString();
};

/**
 * Único punto de salida al backend: pone el token, parsea el JSON,
 * convierte los errores en ApiError y cierra la sesión en un 401.
 */
async function request(method, path, { params, body, signal, token: tokenOverride } = {}) {
  const { token: storedToken, logout } = useAuthStore.getState();
  const token = tokenOverride ?? storedToken;
  const headers = { Accept: "application/json" };
  const isForm = typeof FormData !== "undefined" && body instanceof FormData; // el navegador pone el Content-Type
  if (body !== undefined && !isForm) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;

  let res;
  try {
    res = await fetch(buildUrl(path, params), {
      method,
      headers,
      body: body === undefined ? undefined : isForm ? body : JSON.stringify(body),
      signal,
    });
  } catch (err) {
    if (err.name === "AbortError") throw err;
    throw new ApiError("No pudimos conectarnos. Revisa tu internet e intenta de nuevo.", 0);
  }

  const data = res.status === 204 ? null : await res.json().catch(() => null);

  if (!res.ok) {
    if (res.status === 401 && token) logout();
    throw new ApiError(data?.message ?? "Ocurrió un error. Intenta de nuevo.", res.status, data);
  }
  return data;
}

export const api = {
  get: (path, opts) => request("GET", path, opts),
  post: (path, body, opts) => request("POST", path, { ...opts, body }),
  put: (path, body, opts) => request("PUT", path, { ...opts, body }),
  patch: (path, body, opts) => request("PATCH", path, { ...opts, body }),
  delete: (path, opts) => request("DELETE", path, opts),
};
