/** Tipos de documento para la factura (códigos del SIN entre paréntesis). */
export const DOC_TYPES = [
  { value: "NIT", label: "NIT", sin: 5 },
  { value: "CI", label: "CI", sin: 1 },
  { value: "CEX", label: "Carnet de extranjero", sin: 2 },
  { value: "PAS", label: "Pasaporte", sin: 3 },
];

/** Factura sin nombre: el SIN usa el código 99002 / "S/N". */
export const NO_NAME_BILLING = { docType: "CI", number: "99002", complement: "", name: "S/N", email: "" };

export const docLabel = (b) => {
  if (!b) return "";
  if (b.number === NO_NAME_BILLING.number) return "Sin nombre (S/N)";
  const type = DOC_TYPES.find((d) => d.value === b.docType)?.value ?? b.docType;
  return `${type} ${b.number}${b.complement ? `-${b.complement}` : ""}`;
};
