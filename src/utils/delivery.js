import { formatBs } from "./format";
import { distanceKm as haversine } from "./geo";

/**
 * Envío a domicilio: una tabla general (Configuración de la tienda) con tramos
 * [{ upToKm, cost }]. El costo depende solo de la distancia cliente ↔ sucursal.
 */

/** Distancia en km entre { lat, lng } y { lat, lng }, con un decimal. */
export const distanceKm = (a, b) => Math.round(haversine(a.lat, a.lng, b.lat, b.lng) * 10) / 10;

export const maxRadiusKm = (tiers) => (tiers.length ? tiers[tiers.length - 1].upToKm : 0);

/** Costo para una distancia; null si queda fuera del radio. */
export const costForDistance = (km, tiers) => tiers.find((t) => km <= t.upToKm)?.cost ?? null;

/** "Bs. 15 a Bs. 30" (o un solo precio si todos los tramos cuestan igual). */
export const costRangeLabel = (tiers) => {
  if (!tiers.length) return "";
  const costs = tiers.map((t) => t.cost);
  const min = Math.min(...costs);
  const max = Math.max(...costs);
  return min === max ? formatBs(min) : `${formatBs(min)} a ${formatBs(max)}`;
};

/** Filas para mostrar la tabla: [{ from, to, cost }] */
export const tierRows = (tiers) => tiers.map((t, i) => ({ from: i ? tiers[i - 1].upToKm : 0, to: t.upToKm, cost: t.cost }));
