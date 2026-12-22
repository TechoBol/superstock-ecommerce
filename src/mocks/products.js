/**
 * Catálogo de ejemplo (sale de los diseños). Se usa mientras VITE_USE_MOCKS=true.
 * Mismo formato que debe devolver el API: GET /store/products.
 */
const slugify = (s) =>
  s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
    .replace(/["']/g, "").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

// [nombre, tipo, marca, precio, precioAntes, badge, stock, attrs, foto, extra]
const RAW = {
  herramientas: [
    ["Taladro percutor 750 W", "Taladros", "Bosch", 489, null, "Más vendido", 24, {}, "taladro", { code: "HE-TP750", variants: [
      { id: "solo", name: "Solo taladro", price: 489 },
      { id: "kit", name: "Kit con maletín y 10 brocas", price: 589 },
    ] }],
    ["Amoladora angular 4 1/2\" 850 W", "Amoladoras", "Makita", 420, null, null, 18, {}, "amoladora"],
    ["Rotomartillo SDS Plus 800 W", "Rotomartillos", "DeWalt", 1150, null, "Nuevo", 9, {}, "rotomartillo"],
    ["Sierra circular 7 1/4\" 1.400 W", "Sierras", "Makita", 890, null, null, 11, {}, "sierra"],
    ["Atornillador inalámbrico 20 V", "Taladros", "Total", 459, 540, null, 12, {}, "atornillador"],
    ["Juego de llaves combinadas 12 piezas", "Herramientas manuales", "Truper", 165, null, null, 40, {}, "juego de llaves"],
    ["Nivel láser de líneas cruzadas", "Medición", "Bosch", 780, null, null, 7, {}, "nivel"],
    ["Caladora 650 W con 5 hojas", "Sierras", "Total", 349, null, null, 15, {}, "caladora"],
    ["Martillo de uña fibra de vidrio 16 oz", "Herramientas manuales", "Truper", 75, null, null, 60, {}, "martillo"],
    ["Juego de brocas para metal, 15 piezas", "Brocas y accesorios", "Truper", 99, 130, null, 6, {}, "brocas"],
    ["Esmeril de banco 6\", 370 W", "Amoladoras", "Total", 520, 650, null, 4, {}, "esmeril"],
    ["Lijadora orbital 250 W", "Herramientas manuales", "Total", 260, 320, null, 9, {}, "lijadora"],
  ],
  fumigacion: [
    ["Fumigadora de mochila manual 20 L", "Manuales", "Truper", 320, null, "Más vendido", 30, { capacity: "20 L" }, "fumigadora manual"],
    ["Fumigadora a motor 2 tiempos 25 L", "A motor", "Total", 1650, null, null, 0, { capacity: "25 L o más" }, "fumigadora a motor"],
    ["Fumigadora a batería 16 L, 12 V", "A batería", "Truper", 690, 810, null, 5, { capacity: "12 a 16 L" }, "fumigadora a batería"],
    ["Pulverizador de presión 8 L", "Manuales", "Truper", 145, null, null, 25, { capacity: "Hasta 8 L" }, "pulverizador"],
    ["Termonebulizadora portátil 6 L", "Termonebulizadoras", "SuperStock", 3200, null, "Nuevo", 3, { capacity: "Hasta 8 L" }, "termonebulizadora"],
    ["Fumigadora de mochila 16 L con lanza de bronce", "Manuales", "Total", 275, null, null, 14, { capacity: "12 a 16 L" }, "fumigadora 16 L"],
    ["Kit de 4 boquillas regulables de bronce", "Accesorios", "Truper", 60, null, null, 50, {}, "boquillas"],
    ["Lanza telescópica de aluminio 1,2 m", "Accesorios", "Truper", 95, null, null, 20, {}, "lanza"],
    ["Mascarilla con filtros para químicos", "Protección", "Truper", 130, null, null, 35, {}, "mascarilla"],
  ],
  "bombas-de-agua": [
    ["Bomba periférica 1/2 HP", "Periféricas", "Truper", 383, 450, null, 7, { power: "1/2 HP", voltage: "220 V" }, "bomba periférica"],
    ["Bomba centrífuga 1 HP, 220 V", "Centrífugas", "Total", 890, null, "Más vendido", 16, { power: "1 HP", voltage: "220 V" }, "bomba centrífuga"],
    ["Bomba sumergible para agua limpia 1 HP", "Sumergibles", "Truper", 1050, null, null, 8, { power: "1 HP", voltage: "220 V" }, "bomba sumergible"],
    ["Bomba de pozo profundo 4\" 1,5 HP", "Pozo profundo", "Total", 3450, null, null, 4, { power: "1,5 a 2 HP", voltage: "380 V (trifásica)" }, "bomba de pozo"],
    ["Presurizadora automática 3/4 HP con tanque", "Presurizadoras", "SuperStock", 1890, null, "Nuevo", 6, { power: "3/4 HP", voltage: "220 V" }, "presurizadora"],
    ["Motobomba a gasolina 2\" 6.5 HP", "A gasolina", "Total", 2150, null, null, 5, { power: "3 HP o más" }, "motobomba"],
    ["Bomba sumergible para agua sucia 3/4 HP", "Sumergibles", "Truper", 820, null, null, 9, { power: "3/4 HP", voltage: "220 V" }, "bomba agua sucia"],
    ["Control automático de presión", "Accesorios", "Truper", 260, null, null, 22, {}, "control de presión"],
    ["Flotador eléctrico para tanque", "Accesorios", "Truper", 85, null, null, 40, {}, "flotador"],
  ],
  "cocina-industrial": [
    ["Freidora industrial 3 quemadores", "Freidoras industriales", "SuperStock", 2900, null, null, 4, { burners: "3 quemadores" }, "freidora 3 quemadores", { heavy: true, eyebrow: "Freidoras · Acero inoxidable · A gas" }],
    ["Freidora industrial 4 quemadores", "Freidoras industriales", "SuperStock", 3600, null, "Más vendido", 5, { burners: "4 quemadores" }, "freidora 4 quemadores", { heavy: true, eyebrow: "Freidoras · Acero inoxidable · A gas" }],
    ["Freidora industrial 5 quemadores", "Freidoras industriales", "SuperStock", 4300, null, null, 2, { burners: "5 quemadores" }, "freidora 5 quemadores", { heavy: true, eyebrow: "Freidoras · Acero inoxidable · A gas" }],
    ["Plancha industrial 3 quemadores", "Planchas industriales", "SuperStock", 2200, null, null, 6, { burners: "3 quemadores" }, "plancha 3 quemadores", { heavy: true, eyebrow: "Planchas · Acero inoxidable · A gas" }],
    ["Plancha industrial 4 quemadores", "Planchas industriales", "SuperStock", 2380, 2800, null, 3, { burners: "4 quemadores" }, "plancha 4 quemadores", { heavy: true, eyebrow: "Planchas · Acero inoxidable · A gas" }],
    ["Plancha industrial 5 quemadores", "Planchas industriales", "SuperStock", 3400, null, "Nuevo", 3, { burners: "5 quemadores" }, "plancha 5 quemadores", { heavy: true, eyebrow: "Planchas · Acero inoxidable · A gas" }],
    ["Canastilla de repuesto para freidora", "Accesorios", "SuperStock", 180, null, null, 20, {}, "canastilla", { eyebrow: "Accesorios · Malla de acero" }],
    ["Regulador de gas de alta presión", "Accesorios", "SuperStock", 150, null, null, 30, {}, "regulador de gas", { eyebrow: "Accesorios · Con manguera de 1,5 m" }],
    ["Espátula y raspador para plancha", "Accesorios", "SuperStock", 65, null, null, 45, {}, "espátula", { eyebrow: "Accesorios · Acero inoxidable" }],
  ],
  limpieza: [
    ["Aspiradora seco y húmedo 15 L", "Seco y húmedo", "Total", 450, null, null, 12, { capacity: "15 a 20 L", motors: "1 motor" }, "aspiradora 15 L", { eyebrow: "Seco y húmedo · 1.000 W · Tanque plástico" }],
    ["Aspiradora seco y húmedo 20 L", "Seco y húmedo", "Total", 560, null, null, 10, { capacity: "15 a 20 L", motors: "1 motor" }, "aspiradora 20 L", { eyebrow: "Seco y húmedo · 1.200 W · Tanque de acero" }],
    ["Aspiradora seco y húmedo 30 L", "Seco y húmedo", "Total", 690, 790, "Oferta", 8, { capacity: "30 L", motors: "1 motor" }, "aspiradora 30 L", { eyebrow: "Seco y húmedo · 1.400 W · Tanque de acero" }],
    ["Aspiradora industrial 60 L, 2 motores", "Industriales", "SuperStock", 1850, null, "Más vendido", 6, { capacity: "60 L o más", motors: "2 motores" }, "aspiradora 60 L", { eyebrow: "Industriales · 2.400 W · Con ruedas" }],
    ["Aspiradora industrial 80 L, 3 motores", "Industriales", "SuperStock", 2650, null, "Nuevo", 4, { capacity: "60 L o más", motors: "3 motores" }, "aspiradora 80 L", { eyebrow: "Industriales · 3.600 W · Con ruedas" }],
    ["Aspiradora industrial 100 L, 3 motores", "Industriales", "SuperStock", 3200, null, null, 3, { capacity: "60 L o más", motors: "3 motores" }, "aspiradora 100 L", { eyebrow: "Industriales · 3.600 W · Volteo de tanque" }],
    ["Filtro de tela de repuesto", "Accesorios", "Total", 85, null, null, 40, {}, "filtro", { eyebrow: "Accesorios · Para tanques de 20 a 30 L" }],
    ["Manguera flexible de 2,5 m", "Accesorios", "Total", 120, null, null, 25, {}, "manguera", { eyebrow: "Accesorios · Diámetro 35 mm" }],
    ["Kit de 4 boquillas: piso, rendija y cepillos", "Accesorios", "Total", 140, null, null, 30, {}, "boquillas", { eyebrow: "Accesorios · Encaje universal 35 mm" }],
  ],
};

const DEFAULT_DESCRIPTION = [
  "Equipo pensado para trabajo frecuente en obra, taller, negocio o casa. Construcción robusta, repuestos disponibles en tienda y garantía de 1 año.",
  "Si tienes dudas sobre el modelo que necesitas, escríbenos por WhatsApp y te asesoramos.",
];

const DRILL = {
  description: [
    "Taladro percutor de 750 W para perforar concreto, ladrillo, madera y metal. La función de percusión se activa con un selector y la velocidad variable te da control desde el primer giro. Incluye mango auxiliar y tope de profundidad.",
    "Ideal para instalaciones en obra, trabajos de mantenimiento y uso frecuente en casa o taller.",
  ],
  specs: [
    ["Potencia", "750 W"],
    ["Velocidad sin carga", "0 – 2.800 rpm"],
    ["Impactos por minuto", "0 – 44.800"],
    ["Mandril", "13 mm, con llave"],
    ["Funciones", "Taladro y percutor, reversa"],
    ["Voltaje", "220 V"],
    ["Peso", "2,1 kg"],
    ["Garantía", "1 año"],
  ],
  gallery: ["Vista frontal", "Vista lateral", "Con maletín", "En uso"],
};

export const ATTR_LABELS = {
  capacity: "Capacidad",
  power: "Potencia",
  voltage: "Voltaje",
  burners: "Quemadores",
  motors: "Motores",
};

let id = 0;
export const PRODUCTS = Object.entries(RAW).flatMap(([category, rows]) =>
  rows.map(([name, type, brand, price, oldPrice, badge, stock, attrs, photo, extra = {}]) => {
    id += 1;
    const slug = slugify(name);
    const isDrill = slug === "taladro-percutor-750-w";
    return {
      id,
      slug,
      code: extra.code ?? `SS-${String(id).padStart(4, "0")}`,
      name,
      category,
      type,
      brand,
      eyebrow: extra.eyebrow ?? `${brand} · ${type}`,
      price,
      oldPrice,
      badge,
      stock,
      sold: 1000 - id * 7 + (badge === "Más vendido" ? 500 : 0),
      createdAt: badge === "Nuevo" ? "2026-12-01" : "2026-06-01",
      attrs,
      heavy: Boolean(extra.heavy),
      delivery: { home: true, pickup: true },
      image: null, // URL real cuando el API la tenga; si no, se muestra el marcador
      imageLabel: `Foto ${photo}`,
      gallery: isDrill ? DRILL.gallery : ["Vista frontal", "Vista lateral", "Detalle", "En uso"],
      variants: extra.variants ?? null,
      description: isDrill ? DRILL.description : DEFAULT_DESCRIPTION,
      specs: isDrill
        ? DRILL.specs
        : [["Marca", brand], ["Tipo", type], ...Object.entries(attrs).map(([k, v]) => [ATTR_LABELS[k] ?? k, v]), ["Garantía", "1 año"]],
      reviews: [],
    };
  }),
);

export const findProduct = (slug) => PRODUCTS.find((p) => p.slug === slug);
