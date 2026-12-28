import { api } from "@/api/client";
import { currentBranchId } from "@/stores/branchStore";

/**
 * Catálogo: todo sale del backend (/api/store). Cada llamada envía
 * ?branch=<id>: el stock y el envío son los de la sucursal elegida.
 * Filtros como query: ?category=<marca>&type=<línea>&min=100
 */
const toQuery = ({ filters = {}, delivery = [], ...rest }) => ({ ...rest, ...filters, delivery });
const withBranch = (params = {}) => ({ ...params, branch: currentBranchId() });

export const listProducts = (params) => api.get("/store/products", { params: withBranch(toQuery(params)) });

export const getProduct = (slug) => api.get(`/store/products/${encodeURIComponent(slug)}`, { params: withBranch() });

export const getProductsBySlugs = (slugs) =>
  api.get("/store/products/by-slugs", { params: withBranch({ slugs: slugs.join(",") }) });

export const getHome = () => api.get("/store/home", { params: withBranch() });

/** Ofertas vigentes en la sucursal → [{ name, endsAt, count, maxDiscount }] */
export const getCurrentOffers = () => api.get("/store/offers/current", { params: withBranch() });

/** Banners de la portada → [{ id, title, text, image, buttonText, link }] */
export const getBanners = () => api.get("/store/banners");

export const suggest = (q) => api.get("/store/suggestions", { params: withBranch({ q }) });

/** POST /store/products/:slug/stock-alert (fase 3: aún no existe en el backend) */
export const requestStockAlert = (slug, email) =>
  api.post(`/store/products/${slug}/stock-alert`, { email, branch: currentBranchId() });

/** Formulario de contacto → { ok, ticket } (fase 3: aún no existe en el backend) */
export const sendContact = (data) => api.post("/store/contact", data);
