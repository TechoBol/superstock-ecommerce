import { io } from "socket.io-client";
import { API_URL, mocked } from "@/api/config";
import { useAuthStore } from "@/stores/authStore";
import { orderKeyFor } from "@/services/orderService";

/**
 * Estado del pedido en vivo (socket.io, namespace /store del backend).
 * El servidor solo avisa "tu pedido cambió" (sin datos) y la página vuelve a
 * pedir el pedido por la API. Para entrar a la sala de un pedido se demuestra
 * acceso igual que en la API: sesión del dueño o la clave del pedido.
 */
const SOCKET_URL = `${API_URL.replace(/\/api\/?$/, "")}/store`;

let socket = null;
const watchers = new Map(); // código → Set(callback)

const join = (code) => socket?.emit("watchOrder", { code, key: orderKeyFor(code) });

const ensureSocket = () => {
  if (socket) return socket;
  socket = io(SOCKET_URL, {
    // El token se lee al conectar: las reconexiones usan la sesión actual
    auth: (cb) => cb({ token: useAuthStore.getState().token ?? "" }),
    transports: ["websocket", "polling"],
  });
  // Al (re)conectar se vuelve a entrar a las salas: el servidor no las recuerda
  socket.on("connect", () => watchers.forEach((_, code) => join(code)));
  socket.on("orderChanged", () => watchers.forEach((set) => set.forEach((cb) => cb())));
  return socket;
};

/** Escucha cambios del pedido; devuelve la función para dejar de escuchar. */
export function watchOrder(code, onChange) {
  if (!code || !API_URL || mocked("orders")) return () => {};
  ensureSocket();
  if (!watchers.has(code)) {
    watchers.set(code, new Set());
    if (socket.connected) join(code);
  }
  watchers.get(code).add(onChange);
  return () => {
    const set = watchers.get(code);
    set?.delete(onChange);
    if (set && !set.size) watchers.delete(code);
    if (!watchers.size && socket) {
      socket.disconnect();
      socket = null;
    }
  };
}

/** Al iniciar o cerrar sesión cambia quién es el dueño: reconectar con el token nuevo */
useAuthStore.subscribe((s, prev) => {
  if (socket && s.token !== prev.token) {
    socket.disconnect().connect();
  }
});
