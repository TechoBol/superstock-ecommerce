/** Pedidos de ejemplo. GET /store/orders */
const item = (slug, name, qty, price, imageLabel, variant) => ({ slug, name, qty, price, imageLabel, variant });

export const ORDERS = [
  {
    code: "SS-10428",
    status: "shipping",
    createdAt: "2026-12-18T11:20:00",
    paidAt: "2026-12-18T11:24:00",
    preparedAt: "2026-12-18T15:10:00",
    shippedAt: "2026-12-19T09:12:00",
    items: [
      item("taladro-percutor-750-w", "Taladro percutor 750 W", 1, 489, "Foto taladro", "Solo taladro"),
      item("plancha-industrial-4-quemadores", "Plancha industrial 4 quemadores", 1, 2380, "Foto plancha"),
      item("esmeril-de-banco-6-370-w", "Esmeril de banco 6\", 370 W", 4, 520, "Foto esmeril"),
    ],
    shipping: 30,
    delivery: {
      method: "home",
      address: { alias: "Casa", street: "Calle Jordán 456", zone: "Cercado", receiver: "Carla Rojas", phone: "+591 712 34567" },
      slot: { date: "2026-12-19", from: "9:00", to: "13:00" },
      driver: "Juan Pérez · Camioneta blanca",
    },
    billing: { docType: "NIT", number: "1023456027", name: "Empresa Ejemplo S.R.L.", email: "carla.rojas@correo.com" },
  },
  {
    code: "SS-10433",
    status: "pending_payment",
    createdAt: "2026-12-18T16:02:00",
    items: [item("bomba-periferica-1-2-hp", "Bomba periférica 1/2 HP", 1, 383, "Foto bomba")],
    shipping: 30,
    delivery: { method: "home", address: { alias: "Casa", street: "Calle Jordán 456", zone: "Cercado" } },
    note: "El QR venció. Genera uno nuevo: guardamos tus productos hasta las 23:59.",
  },
  {
    code: "SS-10391",
    status: "delivered",
    createdAt: "2026-12-02T10:00:00",
    items: [item("aspiradora-seco-y-humedo-30-l", "Aspiradora seco y húmedo 30 L", 1, 690, "Foto aspiradora")],
    shipping: 30,
    delivery: { method: "home", address: { alias: "Casa", street: "Calle Jordán 456", zone: "Cercado" } },
    billing: { docType: "CI", number: "6543210", name: "Carla Rojas" },
  },
  {
    code: "SS-10356",
    status: "picked_up",
    createdAt: "2026-11-15T10:00:00",
    items: [
      item("rotomartillo-sds-plus-800-w", "Rotomartillo SDS Plus 800 W", 1, 1150, "Foto rotomartillo"),
      item("juego-de-brocas-para-metal-15-piezas", "Juego de brocas para metal, 15 piezas", 1, 99, "Foto brocas"),
    ],
    shipping: 0,
    delivery: { method: "pickup" },
    billing: { docType: "CI", number: "6543210", name: "Carla Rojas" },
  },
  {
    code: "SS-10277",
    status: "cancelled",
    createdAt: "2026-11-03T10:00:00",
    items: [item("fumigadora-de-mochila-manual-20-l", "Fumigadora de mochila manual 20 L", 1, 320, "Foto fumigadora")],
    shipping: 30,
    delivery: { method: "home" },
    note: "Se canceló porque el QR venció sin pago. No se te cobró nada.",
  },
];
