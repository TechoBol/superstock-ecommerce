import { useMemo } from "react";
import { useStoreInfoStore } from "@/stores/storeInfoStore";
import { useBranchStore } from "@/stores/branchStore";
import { STORE } from "@/constants/store";
import { distanceKm, costForDistance, maxRadiusKm, costRangeLabel } from "@/utils/delivery";
import { formatBs } from "@/utils/format";

/**
 * Datos de la tienda para las pantallas: los generales + los de la sucursal
 * elegida (dirección, horario, teléfono), todo desde el backend. El envío es
 * general por distancia: con la ubicación del cliente sale el costo exacto;
 * sin ella se muestra el rango ("Bs. 15 a Bs. 30").
 * constants/store.js solo tiene los valores por defecto mientras carga.
 */
export function useStoreInfo() {
  const settings = useStoreInfoStore((s) => s.settings);
  const branchId = useBranchStore((s) => s.branchId);
  const source = useBranchStore((s) => s.source);
  const coords = useBranchStore((s) => s.coords);

  return useMemo(() => {
    const branches = settings?.branches ?? [];
    const branch = branches.find((b) => b.id === branchId) ?? branches[0] ?? null;
    const schedule = branch?.schedule?.length ? branch.schedule : STORE.schedule;
    const whatsapp = branch?.whatsapp ?? settings?.whatsapp ?? STORE.whatsapp;
    const whatsappUrl = branch?.whatsappUrl ?? settings?.whatsappUrl ?? STORE.whatsappUrl;
    const tiers = settings?.deliveryTiers?.length ? settings.deliveryTiers : STORE.shippingTiers;
    const km = coords && branch?.latitude != null ? distanceKm(coords, { lat: branch.latitude, lng: branch.longitude }) : null;
    const cost = km != null ? costForDistance(km, tiers) : null;
    return {
      ...STORE,
      name: settings?.name ?? STORE.name,
      email: settings?.email ?? STORE.email,
      pickupReadyHours: settings?.pickupReadyHours ?? STORE.pickupReadyHours,
      cutoffHour: settings?.cutoffHour ?? STORE.cutoffHour,
      maintenanceUntil: settings?.maintenanceUntil ?? null,
      whatsapp,
      whatsappUrl,
      ...(branch && {
        branchName: branch.name,
        city: branch.city ?? "",
        address: branch.address ?? "",
        addressArea: branch.city ?? "",
        addressNote: "",
        pickupDesk: branch.pickupNote ?? "",
        phone: branch.phone ?? null,
        phoneUrl: branch.phoneUrl ?? null,
        mapsUrl: branch.mapsUrl ?? null,
      }),
      shippingTiers: tiers,
      shippingRadiusKm: maxRadiusKm(tiers),
      // null = aún no sabemos la distancia (sin ubicación)
      shippingCost: cost,
      shippingLabel: cost != null ? formatBs(cost) : costRangeLabel(tiers),
      schedule,
      hours: schedule.map(([d, h]) => `${d} · ${h}`)[0] ?? "",
      branch,
      branches,
      branchSource: source,
      coords,
      distanceKm: km,
      // Sin ubicación no sabemos: se asume que sí y se confirma con la dirección
      delivers: km == null || cost != null,
    };
  }, [settings, branchId, source, coords]);
}
