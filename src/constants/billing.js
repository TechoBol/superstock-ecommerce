/** Tipos de documento para la factura (códigos del SIN entre paréntesis). */
export const DOC_TYPES = [
  { value: "NIT", label: "NIT", sin: 5 },
  { value: "CI", label: "CI", sin: 1 },
  { value: "CEX", label: "Carnet de extranjero", sin: 2 },
  { value: "PAS", label: "Pasaporte", sin: 3 },
];

/**
 * La tienda siempre factura con NIT o CI (el pedido se factura sí o sí).
 * 99002 / "S/N" es el código del SIN para "sin nombre": ya no se acepta.
 */
export const isNoName = (b) => String(b?.number ?? "").trim() === "99002" || String(b?.name ?? "").trim().toUpperCase() === "S/N";

export const docLabel = (b) => {
  if (!b) return "";
  if (isNoName(b)) return "Sin nombre (S/N)";
  const type = DOC_TYPES.find((d) => d.value === b.docType)?.value ?? b.docType;
  return `${type} ${b.number}${b.complement ? `-${b.complement}` : ""}`;
};
