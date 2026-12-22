/** Datos fijos de la tienda que aparecen en varias pantallas. */
export const STORE = {
  name: "SuperStock",
  whatsapp: "+591 700 12345",
  whatsappUrl: "https://wa.me/59170012345",
  email: "ventas@superstock.com.bo",
  hours: "Lun a sáb · 8:30 a 19:00",
  city: "Cochabamba, Bolivia",
  address: "Av. Blanco Galindo N° 1450, km 3,5",
  addressArea: "Cercado, Cochabamba",
  addressNote: "A media cuadra del surtidor, con parqueo para clientes.",
  pickupDesk: "Retiro de pedidos en la caja 3. Lleva tu número de pedido y tu CI.",
  phone: "+591 4 425 1234",
  phoneUrl: "tel:+59144251234",
  mapsUrl: "https://maps.google.com/?q=Av.+Blanco+Galindo+km+3.5+Cochabamba",
  schedule: [
    ["Lunes a viernes", "8:30 a 19:00"],
    ["Sábado", "8:30 a 19:00"],
    ["Domingo y feriados", "Cerrado"],
  ],
  shippingRadiusKm: 12,
  shippingCost: 30,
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
