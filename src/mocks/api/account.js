import { db, save, userIdFromToken } from "../db";
import { NOTIFICATION_PREFS } from "../account";
import { ApiError } from "@/api/client";
import { useAuthStore } from "@/stores/authStore";
import { sleep } from "@/utils/sleep";

const uid = () => {
  const id = userIdFromToken(useAuthStore.getState().token);
  if (!id) throw new ApiError("Inicia sesión para continuar.", 401);
  return id;
};

const list = (table) => {
  const id = uid();
  db()[table][id] ??= table === "notifications" ? structuredClone(NOTIFICATION_PREFS) : [];
  return db()[table][id];
};

const nextId = (rows) => Math.max(0, ...rows.map((r) => r.id)) + 1;

/** PUT /store/me */
export async function updateProfile(changes) {
  await sleep(300);
  const user = db().users.find((u) => u.id === uid());
  Object.assign(user, changes);
  save();
  const { password: _password, ...publicUser } = user;
  return publicUser;
}

/** POST/DELETE /store/me/avatar */
export async function setAvatar(blob) {
  await sleep(300);
  const user = db().users.find((u) => u.id === uid());
  user.avatar = blob
    ? await new Promise((resolve) => {
        const r = new FileReader();
        r.onload = () => resolve(r.result);
        r.readAsDataURL(blob);
      })
    : null;
  user.avatarSource = blob ? "upload" : null;
  save();
  const { password: _password, ...publicUser } = user;
  return publicUser;
}

/** PUT /store/me/password */
export async function changePassword({ current, next }) {
  await sleep(400);
  const user = db().users.find((u) => u.id === uid());
  if (user.password !== current) throw new ApiError("La contraseña actual no es correcta.", 400);
  user.password = next;
  save();
  return { ok: true };
}

// Direcciones y datos de facturación: el mismo CRUD para las dos tablas
const crud = (table, mainKey) => ({
  list: async () => {
    await sleep(200);
    return list(table);
  },
  save: async (row) => {
    await sleep(300);
    const rows = list(table);
    if (row[mainKey]) rows.forEach((r) => { r[mainKey] = false; });
    if (row.id) Object.assign(rows.find((r) => r.id === row.id), row);
    else rows.push({ ...row, id: nextId(rows), [mainKey]: row[mainKey] || rows.length === 0 });
    save();
    return rows;
  },
  remove: async (id) => {
    await sleep(200);
    const rows = list(table);
    const idx = rows.findIndex((r) => r.id === id);
    const [removed] = rows.splice(idx, 1);
    if (removed?.[mainKey] && rows[0]) rows[0][mainKey] = true;
    save();
    return rows;
  },
  setMain: async (id) => {
    await sleep(200);
    const rows = list(table);
    rows.forEach((r) => { r[mainKey] = r.id === id; });
    save();
    return rows;
  },
});

export const addresses = crud("addresses", "main");
export const billingProfiles = crud("billing", "default");

/** GET /store/me/devices */
export async function listDevices() {
  await sleep(200);
  return list("devices");
}

/** DELETE /store/me/devices/:id  (id = "others" cierra todas menos la actual) */
export async function revokeDevice(id) {
  await sleep(300);
  const rows = list("devices");
  const keep = rows.filter((d) => d.current || (id !== "others" && d.id !== id));
  rows.splice(0, rows.length, ...keep);
  save();
  return rows;
}

/** GET /store/me/notifications */
export async function getNotificationPrefs() {
  await sleep(200);
  return list("notifications");
}

/** PATCH /store/me/notifications */
export async function setNotificationPref(id, on) {
  await sleep(150);
  list("notifications").forEach((g) => g.items.forEach((i) => { if (i.id === id && !i.locked) i.on = on; }));
  save();
  return list("notifications");
}

/** POST /store/me/delete-request */
export async function requestAccountDeletion() {
  await sleep(400);
  return { ok: true };
}
