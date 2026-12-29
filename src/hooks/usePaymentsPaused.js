import { useEffect } from "react";
import { getSettings } from "@/services/storeService";
import { useStoreInfoStore } from "@/stores/storeInfoStore";

const REFRESH_MS = 60_000;

/**
 * ¿Los pagos en línea están en pausa? (pasarela QR desactivada en el sistema).
 * Mientras la pantalla está abierta se vuelve a consultar cada minuto, así el
 * aviso aparece y desaparece solo, sin recargar.
 */
export function usePaymentsPaused() {
  const paused = useStoreInfoStore((s) => Boolean(s.settings?.paymentsPaused));
  useEffect(() => {
    let alive = true;
    const refresh = () =>
      getSettings()
        .then((settings) => alive && useStoreInfoStore.getState().setSettings(settings))
        .catch(() => {});
    refresh();
    const t = setInterval(refresh, REFRESH_MS);
    return () => {
      alive = false;
      clearInterval(t);
    };
  }, []);
  return paused;
}
