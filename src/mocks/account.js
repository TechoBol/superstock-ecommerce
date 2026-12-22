/** Cuenta de ejemplo (la de los diseños). GET /store/me y relacionados. */
export const DEMO_USER = {
  id: 1,
  firstName: "Carla",
  lastName: "Rojas",
  email: "carla.rojas@correo.com",
  emailVerified: true,
  phone: "+591 712 34567",
  ci: "6543210",
  birthDate: "",
  customerSince: "2026-03-10",
  google: "carla.rojas@gmail.com",
};

export const DEMO_PASSWORD = "Superstock1";

export const ADDRESSES = [
  { id: 1, alias: "Casa", street: "Calle Jordán 456", zone: "Cercado", reference: "portón verde", receiver: "Carla Rojas", phone: "+591 712 34567", main: true },
  { id: 2, alias: "Obra", street: "Av. Ecológica km 2", zone: "Tiquipaya", reference: "lote con letrero azul", receiver: "Marco Vargas", phone: "+591 765 43210", main: false },
];

export const BILLING_PROFILES = [
  { id: 1, alias: "A mi nombre", docType: "CI", number: "6543210", complement: "", name: "Carla Rojas", email: "carla.rojas@correo.com", default: true },
  { id: 2, alias: "Mi trabajo", docType: "NIT", number: "1023456027", complement: "", name: "Empresa Ejemplo S.R.L.", email: "facturas@empresaejemplo.bo", default: false },
];

export const DEVICES = [
  { id: "d1", name: "Chrome en Windows", type: "desktop", place: "Cochabamba", lastSeen: "Ahora", current: true },
  { id: "d2", name: "Safari en iPhone", type: "mobile", place: "Cochabamba", lastSeen: "Hace 2 días", current: false },
  { id: "d3", name: "Edge en Windows", type: "desktop", place: "Quillacollo", lastSeen: "Hace 3 semanas", current: false },
];

export const NOTIFICATION_PREFS = [
  {
    group: "Sobre tus pedidos",
    items: [
      { id: "orderWhatsapp", title: "Estado del pedido por WhatsApp", text: "Cuando se confirme el pago, salga el pedido y se entregue.", on: true },
      { id: "invoiceEmail", title: "Confirmación y factura por correo", text: "Siempre te enviamos la factura electrónica: no se puede desactivar.", on: true, locked: true },
    ],
  },
  {
    group: "Sobre productos",
    items: [
      { id: "priceDrop", title: "Bajó de precio un favorito", text: "Te avisamos si un producto que guardaste baja de precio.", on: true },
      { id: "backInStock", title: "Volvió el stock", text: "Cuando pediste \"Avisarme cuando vuelva\" en un producto agotado.", on: true },
    ],
  },
  {
    group: "Promociones",
    items: [
      { id: "newsEmail", title: "Ofertas y novedades", text: "Ofertas de temporada y productos nuevos, máximo 2 correos al mes.", on: false },
      { id: "newsWhatsapp", title: "Ofertas por WhatsApp", text: "Solo ofertas importantes, como Fin de año.", on: false },
    ],
  },
];
