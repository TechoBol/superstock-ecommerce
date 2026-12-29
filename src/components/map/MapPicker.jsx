import { Suspense, lazy, useRef, useState } from "react";
import styled from "styled-components";
import { LocateFixed, MapPin } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Spinner } from "@/components/ui/Feedback";
import { Modal, CloseButton, OverlayHeader } from "@/components/ui/Overlay";
import { useStoreInfo } from "@/hooks/useStoreInfo";
import { canUseGps, getPosition } from "@/utils/geo";
import { costForDistance, distanceKm } from "@/utils/delivery";
import { formatBs } from "@/utils/format";

// El mapa (Leaflet + sus estilos) se descarga solo cuando se abre el selector
const LeafletMap = lazy(() => import("./LeafletMap"));

/** Centro de Cochabamba: si no hay ubicación ni sucursal con coordenadas */
const FALLBACK = { lat: -17.3935, lng: -66.157 };

/**
 * Elegir un punto en el mapa: el pin queda fijo al centro y el cliente mueve el
 * mapa debajo (como en las apps de delivery). `describe(coords)` muestra en vivo
 * qué significa ese punto (distancia, costo de envío…).
 */
export function MapPickerPanel({ initial, title = "Marca tu ubicación", describe, confirmLabel = "Confirmar ubicación", onConfirm, onCancel, showClose = true }) {
  const store = useStoreInfo();
  const branchCenter = store.branch?.latitude != null ? { lat: store.branch.latitude, lng: store.branch.longitude } : null;
  // Punto de partida: se fija al abrir (el mapa lo mueve el cliente después)
  const [start] = useState(() => initial ?? branchCenter ?? FALLBACK);
  const [coords, setCoords] = useState(start);
  const [locating, setLocating] = useState(false);
  const [geoError, setGeoError] = useState("");
  const [saving, setSaving] = useState(false);
  const map = useRef(null);
  const gps = canUseGps();

  const locate = async () => {
    setLocating(true);
    setGeoError("");
    try {
      const c = await getPosition();
      map.current?.flyTo(c);
      setCoords(c);
    } catch (err) {
      setGeoError(err?.code === 1 ? "No diste permiso para usar tu ubicación: mueve el mapa hasta tu dirección." : "No pudimos obtener tu ubicación: mueve el mapa hasta tu dirección.");
    } finally {
      setLocating(false);
    }
  };

  const confirm = async () => {
    setSaving(true);
    try {
      await onConfirm(coords);
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <OverlayHeader>
        <span>{title}</span>
        {showClose && <CloseButton onClick={onCancel} />}
      </OverlayHeader>
      <MapBox>
        <Suspense fallback={<Loading><Spinner /></Loading>}>
          <LeafletMap ref={map} center={start} zoom={initial ? 17 : 14} branches={store.branches} onMove={setCoords} />
        </Suspense>
        <Pin aria-hidden="true"><MapPin size={40} strokeWidth={2.25} /></Pin>
        {gps && (
          <GpsButton type="button" onClick={locate} disabled={locating} aria-label="Usar mi ubicación">
            {locating ? <Spinner $size="1.25rem" /> : <LocateFixed size={20} aria-hidden="true" />}
          </GpsButton>
        )}
      </MapBox>
      <Footer>
        <p className="hint">Mueve el mapa hasta que el pin quede sobre tu puerta. También puedes acercar o alejar.</p>
        {geoError && <p className="error" role="alert">{geoError}</p>}
        {describe && <div className="describe" aria-live="polite">{describe(coords)}</div>}
        <Actions>
          <Button variant="ghost" onClick={onCancel}>Cancelar</Button>
          <Button onClick={confirm} loading={saving}>{confirmLabel}</Button>
        </Actions>
      </Footer>
    </>
  );
}

/** Lo que significa el punto para un envío desde la sucursal elegida */
export function DeliveryHint({ coords }) {
  const store = useStoreInfo();
  const b = store.branch;
  if (!coords) return null;
  if (b?.latitude == null || b?.longitude == null) {
    return <span>{b?.name ?? "Esta sucursal"} todavía no tiene su ubicación cargada: no podemos calcular el envío desde ahí.</span>;
  }
  const km = distanceKm(coords, { lat: b.latitude, lng: b.longitude });
  const cost = costForDistance(km, store.shippingTiers);
  return cost == null ? (
    <span>A <b>{km} km</b> de {b.name}: fuera de la zona de envío (hasta {store.shippingRadiusKm} km). Puedes retirar gratis en la tienda.</span>
  ) : (
    <span>A <b>{km} km</b> de {b.name} · envío <b>{formatBs(cost)}</b></span>
  );
}

/** El selector dentro de su propia ventana */
export function MapPickerModal({ open, onClose, ...props }) {
  return (
    <Modal open={open} onClose={onClose} label={props.title ?? "Marca tu ubicación"} width="44rem">
      {open && <MapPickerPanel {...props} onCancel={onClose} />}
    </Modal>
  );
}

const MapBox = styled.div`
  position: relative;
  height: clamp(16rem, 52vh, 28rem);
  background: ${({ theme }) => theme.map.bg};
  overflow: hidden;
  .leaflet-container { font: inherit; background: ${({ theme }) => theme.map.bg}; }
  .leaflet-tile-pane { filter: ${({ theme }) => theme.map.tileFilter}; }
  .leaflet-control-attribution { font-size: 0.6875rem; }
  .ss-branch-marker span {
    display: block; width: 22px; height: 22px; border-radius: 50%;
    background: ${({ theme }) => theme.map.branchBg};
    border: 3px solid ${({ theme }) => theme.map.branchBorder};
    box-shadow: 0 1px 4px ${({ theme }) => theme.map.pinShadow};
  }
`;
const Loading = styled.div`position: absolute; inset: 0; display: grid; place-items: center;`;
/* La punta del pin marca el centro exacto del mapa */
const Pin = styled.div`
  position: absolute; left: 50%; top: 50%; z-index: 500;
  transform: translate(-50%, -100%);
  pointer-events: none;
  color: ${({ theme }) => theme.map.pin};
  filter: drop-shadow(0 3px 4px ${({ theme }) => theme.map.pinShadow});
  svg { display: block; fill: ${({ theme }) => theme.map.pinRing}; }
`;
const GpsButton = styled.button`
  position: absolute; right: 0.75rem; bottom: 1.75rem; z-index: 500;
  width: 2.75rem; height: 2.75rem; display: grid; place-items: center;
  border: 1px solid ${({ theme }) => theme.colors.border}; border-radius: 50%;
  background: ${({ theme }) => theme.colors.bg}; color: ${({ theme }) => theme.colors.primary};
  box-shadow: 0 2px 6px ${({ theme }) => theme.map.pinShadow};
  &:disabled { opacity: 0.7; }
`;
const Footer = styled.div`
  display: flex; flex-direction: column; gap: 0.75rem;
  padding: 1rem 1.5rem 1.25rem;
  .hint { font-size: 0.875rem; color: ${({ theme }) => theme.colors.textSecondary}; }
  .error { font-size: 0.875rem; color: ${({ theme }) => theme.colors.danger}; }
  .describe { font-size: 0.9375rem; line-height: 1.5; b { font-weight: 600; } }
  ${({ theme }) => theme.media.mobile} { padding: 0.875rem 1.25rem 1rem; }
`;
const Actions = styled.div`
  display: flex; justify-content: flex-end; gap: 0.75rem;
  ${({ theme }) => theme.media.mobile} { flex-direction: column-reverse; > * { width: 100%; } }
`;
