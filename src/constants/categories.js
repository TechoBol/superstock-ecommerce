import {
  Building2, Sprout, Bug, SprayCan, Home, Droplets, Waves, ShowerHead,
  ChefHat, Drumstick, Sandwich, Truck, Sofa, Warehouse, HardHat, Store,
} from "lucide-react";

/**
 * Categorías de la tienda. Cada una arma su página (CategoryPage) a partir de esto:
 * título, bajada, accesos por uso, filtros y bloques extra.
 * facets[].key = campo del producto que filtra (type, brand o attrs.<x>).
 */
export const CATEGORIES = [
  {
    slug: "herramientas",
    name: "Herramientas",
    title: "Herramientas.",
    subtitle: "productos para construir, reparar y terminar cada trabajo.",
    facets: [
      { key: "type", label: "Tipo" },
      { key: "brand", label: "Marca" },
    ],
  },
  {
    slug: "fumigacion",
    name: "Fumigación",
    title: "Fumigación.",
    subtitle: "productos para proteger tus cultivos, tu jardín y tu casa.",
    uses: [
      { icon: Sprout, title: "Agricultura", text: "Cultivos y huertos" },
      { icon: Home, title: "Jardín", text: "Plantas y césped" },
      { icon: Bug, title: "Control de plagas", text: "Casas y depósitos" },
      { icon: SprayCan, title: "Limpieza y desinfección", text: "Ambientes y vehículos" },
    ],
    facets: [
      { key: "type", label: "Tipo" },
      { key: "attrs.capacity", label: "Capacidad" },
      { key: "brand", label: "Marca" },
    ],
  },
  {
    slug: "bombas-de-agua",
    name: "Bombas de agua",
    title: "Bombas de agua.",
    subtitle: "productos para llevar agua donde la necesitas, con la presión justa.",
    uses: [
      { icon: ShowerHead, title: "Casa y edificios", text: "Más presión en duchas y grifos" },
      { icon: Sprout, title: "Riego", text: "Huertos, jardines y cultivos" },
      { icon: Droplets, title: "Pozos", text: "Extracción desde pozo o cisterna" },
      { icon: Waves, title: "Achique y drenaje", text: "Sótanos, obras y aguas sucias" },
    ],
    facets: [
      { key: "type", label: "Tipo" },
      { key: "attrs.power", label: "Potencia" },
      { key: "attrs.voltage", label: "Voltaje" },
      { key: "brand", label: "Marca" },
    ],
    advice: {
      title: "¿No sabes qué bomba necesitas?",
      text: "Cuéntanos la altura, la distancia y para qué la usarás. Te recomendamos la potencia correcta por WhatsApp.",
      cta: "Pedir asesoría",
    },
  },
  {
    slug: "cocina-industrial",
    name: "Cocina",
    longName: "Cocina industrial",
    title: "Cocina industrial.",
    subtitleFull: "Freidoras y planchas a gas de 3, 4 y 5 quemadores para tu restaurante o negocio.",
    uses: [
      { icon: ChefHat, title: "Restaurantes", text: "Cocina de alto volumen" },
      { icon: Drumstick, title: "Pollerías", text: "Fritura continua todo el día" },
      { icon: Sandwich, title: "Hamburgueserías", text: "Planchas para carnes y panes" },
      { icon: Truck, title: "Food trucks y ferias", text: "Equipos compactos a gas" },
    ],
    facets: [
      { key: "type", label: "Tipo" },
      { key: "attrs.burners", label: "Quemadores" },
    ],
    quickTabs: { key: "attrs.burners", label: "Quemadores" },
    promo: {
      eyebrow: "Equipa tu negocio",
      title: "Freidora + plancha de 4 quemadores a Bs. 5.590",
      text: "Ahorras Bs. 390 frente a comprarlas por separado.",
      cta: "Agregar combo",
      productSlugs: ["freidora-industrial-4-quemadores", "plancha-industrial-4-quemadores"],
    },
  },
  {
    slug: "limpieza",
    name: "Limpieza",
    title: "Limpieza.",
    subtitleFull: "Aspiradoras de seco y húmedo e industriales, de 15 a 100 litros.",
    uses: [
      { icon: Sofa, title: "Hogar", text: "Pisos, alfombras y autos" },
      { icon: Warehouse, title: "Taller y garaje", text: "Aserrín, viruta y polvo" },
      { icon: HardHat, title: "Obra", text: "Escombro fino y agua" },
      { icon: Store, title: "Negocios", text: "Oficinas, hoteles y locales" },
    ],
    facets: [
      { key: "type", label: "Tipo" },
      { key: "attrs.capacity", label: "Capacidad" },
      { key: "attrs.motors", label: "Motores" },
    ],
    quickTabs: { key: "type", label: "Tipo de aspiradora" },
    promo: {
      eyebrow: "Oferta de temporada",
      title: "Aspiradora seco y húmedo 30 L a Bs. 690",
      text: "Antes Bs. 790. Válido hasta agotar stock.",
      cta: "Aprovechar oferta",
      productSlugs: ["aspiradora-seco-y-humedo-30-l"],
    },
  },
];

export const getCategory = (slug) => CATEGORIES.find((c) => c.slug === slug);

// Ícono genérico para tarjetas de categoría sin uso propio
export const FallbackCategoryIcon = Building2;
