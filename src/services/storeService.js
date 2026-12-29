import { api } from "@/api/client";

/** Datos generales de la tienda + sucursales. */
export const getSettings = () => api.get("/store/settings");

/** Categorías de la tienda (las marcas con productos). */
export const getCategories = () => api.get("/store/categories");

/** Sucursal más cercana a una coordenada → { branch, distanceKm, delivers, deliveryCost } */
export const getNearestBranch = (lat, lng) => api.get("/store/branches/nearest", { params: { lat, lng } });

/** Raspa y gana vigente (sin el código) → { id, label, percent|amount, minSubtotal, endsAt } | null */
export const getScratchCard = () => api.get("/store/scratch-coupon");
/** Cuenta que este navegador vio la tarjeta */
export const markScratchSeen = (id) => api.post(`/store/scratch-coupon/${id}/seen`, {});
/** Entrega el código al raspar. again: ya lo había raspado (no se vuelve a contar) */
export const revealScratch = (id, again = false) => api.post(`/store/scratch-coupon/${id}/reveal`, { again });
