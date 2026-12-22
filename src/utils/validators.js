export const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(v).trim());

/** Celular boliviano: 8 dígitos que empiezan en 6 o 7 (acepta +591 y espacios). */
export const isPhone = (v) => /^(\+?591)?[67]\d{7}$/.test(String(v).replace(/[\s-]/g, ""));

/** NIT o CI: solo dígitos, de 5 a 13 (el CI puede llevar complemento: 1234567-1A). */
export const isNitOrCi = (v) => /^\d{5,13}(-\d?[A-Z]?)?$/i.test(String(v).trim());

export const passwordRules = [
  { id: "len", label: "Mínimo 8 caracteres", test: (v) => v.length >= 8 },
  { id: "letter", label: "Al menos una letra", test: (v) => /[a-záéíóúñ]/i.test(v) },
  { id: "num", label: "Al menos un número", test: (v) => /\d/.test(v) },
];

export const isStrongPassword = (v) => passwordRules.every((r) => r.test(v));
