export const API_URL = import.meta.env.VITE_API_URL ?? "";

// Sin backend del ecommerce todavía: los services responden con src/mocks.
// Pon VITE_USE_MOCKS=false cuando el API esté listo.
export const USE_MOCKS = import.meta.env.VITE_USE_MOCKS !== "false";
