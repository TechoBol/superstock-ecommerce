import { api } from "@/api/client";
import { USE_MOCKS } from "@/api/config";
import * as mock from "@/mocks/api/catalog";

/**
 * Catálogo. Cada función llama al API real o al mock con la misma forma de respuesta.
 * Los filtros se envían como query: ?type=Taladros&brand=Bosch&attrs.power=1 HP
 */
const toQuery = ({ filters = {}, delivery = [], ...rest }) => ({ ...rest, ...filters, delivery });

export const listProducts = (params) =>
  USE_MOCKS ? mock.listProducts(params) : api.get("/store/products", { params: toQuery(params) });

export const getProduct = (slug) =>
  USE_MOCKS ? mock.getProduct(slug) : api.get(`/store/products/${slug}`);

export const getProductsBySlugs = (slugs) =>
  USE_MOCKS ? mock.getProductsBySlugs(slugs) : api.get("/store/products/by-slugs", { params: { slugs: slugs.join(",") } });

export const getHome = () => (USE_MOCKS ? mock.getHome() : api.get("/store/home"));

export const suggest = (q) => (USE_MOCKS ? mock.suggest(q) : api.get("/store/suggestions", { params: { q } }));

export const getZones = () => (USE_MOCKS ? mock.getZones() : api.get("/store/zones"));

export const requestStockAlert = (slug, email) =>
  USE_MOCKS ? mock.requestStockAlert(slug, email) : api.post(`/store/products/${slug}/stock-alert`, { email });

/** Formulario de contacto → { ok, ticket } */
export const sendContact = (data) => (USE_MOCKS ? mock.sendContact(data) : api.post("/store/contact", data));
