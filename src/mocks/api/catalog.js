import { PRODUCTS, findProduct } from "../products";
import { ZONES } from "../zones";
import { CATEGORIES } from "@/constants/categories";
import { PAGE_SIZE } from "@/constants/store";
import { sleep } from "@/utils/sleep";

const read = (product, key) =>
  key.startsWith("attrs.") ? product.attrs[key.slice(6)] : product[key];

const normalize = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

const matchesText = (p, q) => {
  const words = normalize(q).split(/\s+/).filter(Boolean);
  const haystack = normalize(`${p.name} ${p.brand} ${p.type} ${p.eyebrow}`);
  return words.every((w) => haystack.includes(w));
};

const SORTERS = {
  relevance: (a, b) => b.sold - a.sold,
  best: (a, b) => b.sold - a.sold,
  price_asc: (a, b) => a.price - b.price,
  price_desc: (a, b) => b.price - a.price,
  new: (a, b) => b.createdAt.localeCompare(a.createdAt),
  discount: (a, b) => (b.oldPrice ? 1 - b.price / b.oldPrice : 0) - (a.oldPrice ? 1 - a.price / a.oldPrice : 0),
  stock_low: (a, b) => a.stock - b.stock,
};

const countBy = (items, key) => {
  const counts = new Map();
  items.forEach((p) => {
    const v = read(p, key);
    if (v) counts.set(v, (counts.get(v) ?? 0) + 1);
  });
  return [...counts].map(([value, count]) => ({ value, count }));
};

/** GET /store/products */
export async function listProducts({
  category, q, filters = {}, min, max, inStock, onSale, delivery = [], sort = "best", page = 1, pageSize = PAGE_SIZE,
} = {}) {
  await sleep();
  const textBase = q ? PRODUCTS.filter((p) => matchesText(p, q)) : PRODUCTS;
  const base = category ? textBase.filter((p) => p.category === category) : textBase;

  let items = base.filter((p) =>
    Object.entries(filters).every(([key, values]) => !values?.length || values.includes(read(p, key))),
  );
  if (min) items = items.filter((p) => p.price >= Number(min));
  if (max) items = items.filter((p) => p.price <= Number(max));
  if (inStock) items = items.filter((p) => p.stock > 0);
  if (onSale) items = items.filter((p) => p.oldPrice);
  if (delivery.includes("home")) items = items.filter((p) => p.delivery.home);
  if (delivery.includes("pickup")) items = items.filter((p) => p.delivery.pickup);
  items = [...items].sort(SORTERS[sort] ?? SORTERS.best);

  const cat = CATEGORIES.find((c) => c.slug === category);
  const facetKeys = cat?.facets.map((f) => f.key) ?? ["type", "brand"];
  const facets = Object.fromEntries(facetKeys.map((key) => [key, countBy(base, key)]));
  // En la búsqueda: cuántos resultados hay en cada categoría
  facets.category = countBy(textBase, "category");
  facets.delivery = [
    { value: "home", count: base.filter((p) => p.delivery.home).length },
    { value: "pickup", count: base.filter((p) => p.delivery.pickup).length },
  ];
  facets.availability = [
    { value: "inStock", count: base.filter((p) => p.stock > 0).length },
    { value: "onSale", count: base.filter((p) => p.oldPrice).length },
  ];

  const total = items.length;
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const current = Math.min(Math.max(1, Number(page)), pageCount);
  return {
    items: items.slice((current - 1) * pageSize, current * pageSize),
    total,
    categoryTotal: base.length,
    page: current,
    pageCount,
    facets,
  };
}

/** GET /store/products/:slug */
export async function getProduct(slug) {
  await sleep();
  const product = findProduct(slug);
  if (!product) return null;
  const related = PRODUCTS.filter((p) => p.category === product.category && p.id !== product.id).slice(0, 4);
  return { product, related };
}

/** GET /store/products/by-slugs?slugs=a,b */
export async function getProductsBySlugs(slugs) {
  await sleep(120);
  return slugs.map(findProduct).filter(Boolean);
}

/** GET /store/home */
export async function getHome() {
  await sleep();
  const bestSellers = ["taladro-percutor-750-w", "fumigadora-de-mochila-manual-20-l", "bomba-periferica-1-2-hp", "freidora-industrial-4-quemadores"].map(findProduct);
  return { bestSellers };
}

/** GET /store/suggestions?q= */
export async function suggest(q) {
  await sleep(120);
  if (!q?.trim()) {
    return { terms: ["taladro", "bomba de agua", "fumigadora", "aspiradora", "freidora"], categories: [], products: [] };
  }
  const products = PRODUCTS.filter((p) => matchesText(p, q)).slice(0, 4);
  const categories = CATEGORIES.filter(
    (c) => normalize(c.name).includes(normalize(q)) || products.some((p) => p.category === c.slug),
  ).slice(0, 3).map((c) => ({ slug: c.slug, name: c.longName ?? c.name, count: PRODUCTS.filter((p) => p.category === c.slug && matchesText(p, q)).length }));
  const all = PRODUCTS.filter((p) => matchesText(p, q));
  // Búsquedas sugeridas: las 2 o 3 primeras palabras de los productos que coinciden
  const terms = [...new Set(all.map((p) => p.name.toLowerCase().split(/[\s,]+/).slice(0, p.name.split(" ").length > 3 ? 2 : 3).join(" ")))].slice(0, 4);
  return { terms, categories, products, total: all.length };
}

/** GET /store/zones */
export async function getZones() {
  await sleep(120);
  return ZONES;
}

/** POST /store/products/:slug/stock-alert */
export async function requestStockAlert() {
  await sleep();
  return { ok: true };
}

/** POST /store/contact */
export async function sendContact() {
  await sleep(500);
  return { ok: true, ticket: `CT-${Math.random().toString(36).slice(2, 7).toUpperCase()}` };
}
