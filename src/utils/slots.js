const RANGES = [
  { from: "9:00", to: "13:00" },
  { from: "14:00", to: "18:00" },
];

/** Próximos días de entrega (lunes a sábado), con mañana y tarde. Desde mañana. */
export function deliverySlots(days = 2, from = new Date()) {
  const out = [];
  const d = new Date(from);
  while (out.length < days * RANGES.length) {
    d.setDate(d.getDate() + 1);
    if (d.getDay() === 0) continue; // domingo no entregamos
    const date = d.toISOString().slice(0, 10);
    RANGES.forEach((r) => out.push({ id: `${date}-${r.from}`, date, ...r }));
  }
  return out;
}

export const slotLabel = (slot) => {
  if (!slot) return "";
  const day = new Date(`${slot.date}T12:00:00`).toLocaleDateString("es-BO", { weekday: "short", day: "numeric", month: "short" });
  return `${day.replace(".", "")} · ${slot.from} a ${slot.to}`;
};
