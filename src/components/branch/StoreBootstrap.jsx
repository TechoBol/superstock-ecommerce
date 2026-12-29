import { useEffect } from "react";
import { getSettings, getCategories, getNearestBranch } from "@/services/storeService";
import { useStoreInfoStore } from "@/stores/storeInfoStore";
import { useBranchStore } from "@/stores/branchStore";
import { getPosition } from "@/utils/geo";

/**
 * Al abrir la tienda: trae los datos generales, las sucursales y las
 * categorías, y si el cliente todavía no tiene sucursal le asigna la más
 * cercana a su ubicación (o la primera, si no da permiso). No pinta nada.
 */
export function StoreBootstrap() {
  useEffect(() => {
    let alive = true;
    const { setSettings, setCategories } = useStoreInfoStore.getState();

    getSettings()
      .then(async (settings) => {
        if (!alive) return;
        setSettings(settings);
        const branches = settings.branches ?? [];
        const { branchId, source, setDefault, setNearest } = useBranchStore.getState();
        const valid = branches.some((b) => b.id === branchId);
        if (!branches.length || (valid && source !== "default")) return;
        if (!valid) setDefault(branches[0].id);
        // Pide la ubicación una sola vez; si la niega queda la sucursal por defecto
        if (source === "default" && valid) return;
        try {
          const { lat, lng } = await getPosition();
          const nearest = await getNearestBranch(lat, lng);
          if (alive && nearest?.branch) setNearest(nearest.branch.id, { lat, lng });
        } catch {
          /* sin permiso o sin ubicación: se queda la primera sucursal */
        }
      })
      .catch(() => {});

    getCategories()
      .then((categories) => alive && setCategories(categories))
      .catch(() => {});

    return () => {
      alive = false;
    };
  }, []);

  return null;
}
