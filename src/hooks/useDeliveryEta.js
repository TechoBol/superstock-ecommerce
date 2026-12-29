import { useEffect, useState } from "react";
import { getDeliveryEta } from "@/services/storeService";
import { useBranchStore } from "@/stores/branchStore";

const REFRESH_MS = 5 * 60 * 1000;

/**
 * Hora estimada de llegada de un envío desde la sucursal elegida. Se vuelve a
 * pedir cada 5 minutos (cambia con la hora y con los pedidos en cola).
 * → { eta, loading } · eta = null si no se pudo calcular.
 */
export function useDeliveryEta(enabled = true) {
  const branchId = useBranchStore((s) => s.branchId);
  const [state, setState] = useState({ eta: null, loading: enabled });

  useEffect(() => {
    if (!enabled) return undefined;
    let alive = true;
    const load = () =>
      getDeliveryEta(branchId)
        .then((r) => alive && setState({ eta: r?.eta ?? null, loading: false }))
        .catch(() => alive && setState({ eta: null, loading: false }));
    load();
    const t = setInterval(load, REFRESH_MS);
    return () => {
      alive = false;
      clearInterval(t);
    };
  }, [branchId, enabled]);

  return state;
}
