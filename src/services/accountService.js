import { api } from "@/api/client";
import { mocked } from "@/api/config";
import * as mock from "@/mocks/api/account";
import { NOTIFICATION_PREFS } from "@/constants/notifications";

export const updateProfile = (changes) => (mocked("account") ? mock.updateProfile(changes) : api.put("/store/me", changes));

/** Sube la foto ya recortada (Blob). Devuelve el cliente con la foto nueva. */
export const uploadAvatar = (blob) => {
  if (mocked("account")) return mock.setAvatar(blob);
  const form = new FormData();
  form.append("file", blob, `foto.${blob.type === "image/webp" ? "webp" : "jpg"}`);
  return api.post("/store/me/avatar", form);
};
export const removeAvatar = () => (mocked("account") ? mock.setAvatar(null) : api.delete("/store/me/avatar"));

export const changePassword = (data) =>
  mocked("account") ? mock.changePassword(data) : api.put("/store/me/password", data);

const resource = (path, m) => ({
  list: () => (mocked("account") ? m.list() : api.get(path)),
  save: (row) => (mocked("account") ? m.save(row) : row.id ? api.put(`${path}/${row.id}`, row) : api.post(path, row)),
  remove: (id) => (mocked("account") ? m.remove(id) : api.delete(`${path}/${id}`)),
  setMain: (id) => (mocked("account") ? m.setMain(id) : api.post(`${path}/${id}/main`)),
});

export const addressService = resource("/store/me/addresses", mock.addresses);
export const billingService = resource("/store/me/billing", mock.billingProfiles);

const dayFmt = new Intl.DateTimeFormat("es-BO", { day: "numeric", month: "short", year: "numeric" });
const ago = (iso) => {
  const min = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (min < 10) return "Activo ahora";
  if (min < 60) return `Activo hace ${min} min`;
  if (min < 24 * 60) return `Activo hace ${Math.round(min / 60)} h`;
  return `Último uso: ${dayFmt.format(new Date(iso))}`;
};
// El backend manda fechas; la pantalla muestra textos
const toDevices = (rows) =>
  rows.map((d) => ({ ...d, place: `Inició sesión el ${dayFmt.format(new Date(d.createdAt))}`, lastSeen: d.current ? "Ahora" : ago(d.lastSeenAt) }));

export const listDevices = () => (mocked("account") ? mock.listDevices() : api.get("/store/me/devices").then(toDevices));
export const revokeDevice = (id) =>
  mocked("account") ? mock.revokeDevice(id) : api.delete(`/store/me/devices/${id}`).then(toDevices);

// El backend guarda solo { id: true/false }; los textos están en constants/notifications
const toGroups = ({ prefs }) =>
  NOTIFICATION_PREFS.map((g) => ({ ...g, items: g.items.map((i) => ({ ...i, on: prefs?.[i.id] ?? i.on })) }));

export const getNotificationPrefs = () =>
  mocked("account") ? mock.getNotificationPrefs() : api.get("/store/me/notifications").then(toGroups);
export const setNotificationPref = (id, on) =>
  mocked("account") ? mock.setNotificationPref(id, on) : api.patch("/store/me/notifications", { id, on }).then(toGroups);

export const requestAccountDeletion = () =>
  mocked("account") ? mock.requestAccountDeletion() : api.post("/store/me/delete-request");
