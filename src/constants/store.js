/**
 * Valores por defecto mientras llegan los datos del backend (GET /store/settings).
 * Son los mismos defaults del backend; nada de direcciones ni teléfonos de ejemplo.
 */
export const STORE = {
  name: "SuperStock",
  whatsapp: null,
  whatsappUrl: null,
  email: null,
  hours: "",
  city: "",
  address: "",
  addressArea: "",
  addressNote: "",
  pickupDesk: "",
  phone: null,
  phoneUrl: null,
  mapsUrl: null,
  schedule: [],
  // Tramos de envío por defecto mientras carga la configuración
  shippingTiers: [
    { upToKm: 4, cost: 15 },
    { upToKm: 10, cost: 20 },
    { upToKm: 12, cost: 30 },
  ],
  shippingRadiusKm: 12,
  shippingCost: null,
  shippingLabel: "",
  pickupReadyHours: 2,
  cutoffHour: "16:00",
};

export const SORT_OPTIONS = [
  { value: "best", label: "Más vendidos" },
  { value: "price_asc", label: "Precio: menor a mayor" },
  { value: "price_desc", label: "Precio: mayor a menor" },
  { value: "new", label: "Más nuevos" },
];

export const PAGE_SIZE = 9;
