const thousands = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");

/** 3600 → "Bs. 3.600" (formato de los diseños: punto de miles, sin decimales). */
export const formatBs = (amount) => `Bs. ${thousands(amount ?? 0)}`;

export const discountPercent = (price, oldPrice) =>
  oldPrice && oldPrice > price ? Math.round((1 - price / oldPrice) * 100) : 0;

export const pluralize = (n, one, many) => `${n} ${n === 1 ? one : many}`;

const DAYS = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];
const MONTHS = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];

/** Date → "Sáb 19 dic" */
export const shortDay = (date) => {
  const d = new Date(date);
  return `${DAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]}`;
};

/** Date → "19 de diciembre de 2026" */
export const longDate = (date) =>
  new Date(date).toLocaleDateString("es-BO", { day: "numeric", month: "long", year: "numeric" });
