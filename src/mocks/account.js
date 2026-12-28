/**
 * Preferencias de notificación por defecto de una cuenta nueva.
 * (No hay usuarios, direcciones ni pedidos de ejemplo.)
 */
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
