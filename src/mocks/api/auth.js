import { db, save } from "../db";
import { ApiError } from "@/api/client";
import { sleep } from "@/utils/sleep";

const publicUser = ({ password: _password, ...user }) => user;

/** POST /store/auth/login */
export async function login({ email, password }) {
  await sleep(400);
  const user = db().users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
  if (!user || user.password !== password) {
    throw new ApiError("El correo o la contraseña no coinciden.", 401);
  }
  return { token: `mock-${user.id}`, user: publicUser(user) };
}

/** POST /store/auth/register */
export async function register({ firstName, lastName, email, phone, password }) {
  await sleep(400);
  const data = db();
  if (data.users.some((u) => u.email.toLowerCase() === email.trim().toLowerCase())) {
    throw new ApiError("Ya existe una cuenta con ese correo. Inicia sesión o recupera tu contraseña.", 409);
  }
  const user = {
    id: Math.max(0, ...data.users.map((u) => u.id)) + 1,
    firstName, lastName, email: email.trim(), phone, password,
    emailVerified: false, ci: "", birthDate: "", customerSince: new Date().toISOString(), google: null,
  };
  data.users.push(user);
  save();
  return { token: `mock-${user.id}`, user: publicUser(user) };
}

/** POST /store/auth/recover  (siempre responde ok, para no revelar qué correos existen) */
export async function requestRecovery() {
  await sleep(400);
  return { ok: true };
}

/** POST /store/auth/reset */
export async function resetPassword({ email, password }) {
  await sleep(400);
  const user = db().users.find((u) => u.email.toLowerCase() === String(email).toLowerCase());
  if (user) {
    user.password = password;
    save();
  }
  return { ok: true };
}
