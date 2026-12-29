/** Todas las rutas en un lugar: los componentes usan ROUTES.x en vez de escribir "/x". */
export const ROUTES = {
  home: "/",
  category: (slug) => `/c/${slug}`,
  offers: "/ofertas",
  product: (slug) => `/p/${slug}`,
  search: (q) => (q ? `/buscar?q=${encodeURIComponent(q)}` : "/buscar"),
  favorites: "/favoritos",
  cart: "/carrito",
  zone: "/sucursal",

  // Checkout en una sola página (las rutas viejas de 3 pasos redirigen acá)
  checkout: "/checkout",
  payment: (code) => `/pago/${code}`,
  paymentDone: (code) => `/pago/${code}/confirmado`,
  paymentFailed: (code) => `/pago/${code}/no-completado`,
  order: (code) => `/pedido/${code}`,

  login: "/ingresar",
  register: "/crear-cuenta",
  recover: "/recuperar",
  recoverSent: "/recuperar/enviado",
  newPassword: "/recuperar/nueva",
  verifyEmail: "/verificar-correo",
  deleteAccount: "/eliminar-cuenta",

  account: "/cuenta",
  accountOrders: "/cuenta/pedidos",
  accountAddresses: "/cuenta/direcciones",
  accountBilling: "/cuenta/facturacion",
  accountProfile: "/cuenta/datos",
  accountSecurity: "/cuenta/seguridad",
  accountNotifications: "/cuenta/notificaciones",

  terms: "/terminos",
  privacy: "/privacidad",
  returns: "/devoluciones",
  shipping: "/envios",
  contact: "/contacto",
  serverError: "/error",
  maintenance: "/mantenimiento",
};
