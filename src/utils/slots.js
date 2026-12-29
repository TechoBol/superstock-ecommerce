/** Fecha de hoy en Bolivia (UTC-4) como "AAAA-MM-DD" */
const todayBo = (now = new Date()) => new Date(now.getTime() - 4 * 60 * 60 * 1000).toISOString().slice(0, 10);
const addDays = (date, n) => {
  const d = new Date(`${date}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};

/**
 * Hora estimada de llegada (la calcula el backend con el horario de la
 * sucursal y los envíos en cola) → "hoy entre 11:15 y 12:15",
 * "mañana entre 9:30 y 10:30", "el lunes 4 de enero entre 10:00 y 11:00".
 */
export const etaPhrase = (eta, now = new Date()) => {
  if (!eta?.date) return "";
  const today = todayBo(now);
  const range = `entre ${eta.from} y ${eta.to}`;
  if (eta.date === today) return `hoy ${range}`;
  if (eta.date === addDays(today, 1)) return `mañana ${range}`;
  const day = new Date(`${eta.date}T12:00:00Z`).toLocaleDateString("es-BO", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });
  return `el ${day.replace(",", "")} ${range}`;
};

/**
 * Texto de la entrega guardada en el pedido. Los pedidos nuevos traen la hora
 * estimada ({ estimated: true, date, from, to }); los antiguos, la franja que
 * eligió el cliente ({ date, from, to }).
 */
export const slotLabel = (slot) => {
  if (!slot) return "";
  if (slot.estimated) return `aprox. ${etaPhrase(slot)}`;
  const day = new Date(`${slot.date}T12:00:00`).toLocaleDateString("es-BO", { weekday: "short", day: "numeric", month: "short" });
  return `${day.replace(".", "")} · ${slot.from} a ${slot.to}`;
};
