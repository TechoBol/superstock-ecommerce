import { api } from "@/api/client";

/** Datos generales de la tienda + sucursales. */
export const getSettings = () => api.get("/store/settings");

/** Categorías de la tienda (las marcas con productos). */
export const getCategories = () => api.get("/store/categories");

/** Sucursal más cercana a una coordenada → { branch, distanceKm, delivers, deliveryCost } */
export const getNearestBranch = (lat, lng) => api.get("/store/branches/nearest", { params: { lat, lng } });
