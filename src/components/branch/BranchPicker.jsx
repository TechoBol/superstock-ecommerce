import { useState } from "react";
import styled from "styled-components";
import { LocateFixed, CircleCheck, Info, Map as MapIcon } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { RadioCard } from "@/components/ui/Form";
import { Spinner } from "@/components/ui/Feedback";
import { useBranchStore } from "@/stores/branchStore";
import { useStoreInfo } from "@/hooks/useStoreInfo";
import { getNearestBranch } from "@/services/storeService";
import { canUseGps, getPosition } from "@/utils/geo";
import { MapPickerPanel } from "@/components/map/MapPicker";
import { formatBs } from "@/utils/format";
import { distanceKm, costForDistance, costRangeLabel } from "@/utils/delivery";

/**
 * "¿Desde qué sucursal compras?": la más cercana con la ubicación, o una a
 * mano. La sucursal define el stock que ves, el envío y el retiro.
 */
export function BranchPicker({ onDone }) {
  const store = useStoreInfo();
  const setNearest = useBranchStore((s) => s.setNearest);
  const choose = useBranchStore((s) => s.choose);
  const [picked, setPicked] = useState(store.branch?.id ?? null);
  const [nearest, setNearestResult] = useState(
    store.branchSource === "gps" && store.branch ? { branch: store.branch, coords: store.coords } : null,
  );
  const [locating, setLocating] = useState(false);
  const [geoError, setGeoError] = useState("");
  const [onMap, setOnMap] = useState(false);
  const gps = canUseGps();

  // Punto elegido (GPS o mapa) → sucursal más cercana, distancia y envío
  const applyPoint = async ({ lat, lng }) => {
    const result = await getNearestBranch(lat, lng);
    setNearestResult({ ...result, coords: { lat, lng } });
    setPicked(result.branch.id);
  };
  const confirmMap = async (c) => {
    try {
      await applyPoint(c);
      setGeoError("");
      setOnMap(false);
    } catch {
      setGeoError("No pudimos calcular la sucursal más cercana. Elige la sucursal en la lista.");
      setOnMap(false);
    }
  };

  const locateMe = async () => {
    setLocating(true);
    setGeoError("");
    try {
      await applyPoint(await getPosition());
    } catch (err) {
      setGeoError(
        err?.code === 1
          ? "No diste permiso para usar tu ubicación. Elige la sucursal en la lista."
          : "No pudimos obtener tu ubicación. Elige la sucursal en la lista.",
      );
    } finally {
      setLocating(false);
    }
  };

  const confirm = () => {
    if (nearest && nearest.branch.id === picked) setNearest(picked, nearest.coords);
    else choose(picked);
    onDone?.();
  };

  const branch = store.branches.find((b) => b.id === picked);
  // Con ubicación: distancia y costo a la sucursal elegida en la lista
  const coords = nearest?.coords ?? store.coords;
  const km = coords && branch?.latitude != null ? distanceKm(coords, { lat: branch.latitude, lng: branch.longitude }) : null;
  const cost = km != null ? costForDistance(km, store.shippingTiers) : null;

  if (onMap) {
    return (
      <MapPickerPanel
        title="¿Dónde estás?"
        initial={nearest?.coords ?? store.coords}
        confirmLabel="Buscar la sucursal más cercana"
        showClose={false}
        onConfirm={confirmMap}
        onCancel={() => setOnMap(false)}
      />
    );
  }

  return (
    <Box>
      <h2 id="sucursal-t">¿Desde qué sucursal compras?</h2>
      <p>Te mostramos el stock de esa sucursal, si te llega el envío y dónde retirar.</p>

      {gps && (
        <Button variant="soft" block onClick={locateMe} loading={locating}>
          {!locating && <LocateFixed size={18} aria-hidden="true" />}Usar la sucursal más cercana a mí
        </Button>
      )}
      <Button variant={gps ? "outline" : "soft"} block onClick={() => setOnMap(true)}>
        <MapIcon size={18} aria-hidden="true" />{gps ? "Elegir mi ubicación en el mapa" : "Marcar mi ubicación en el mapa"}
      </Button>
      {geoError && <Error role="alert">{geoError}</Error>}

      <Or>O elige una sucursal</Or>
      {!store.branches.length ? (
        <Spinner />
      ) : (
        <Options role="radiogroup" aria-labelledby="sucursal-t">
          {store.branches.map((b) => (
            <RadioCard
              key={b.id}
              name="sucursal"
              checked={picked === b.id}
              onChange={() => setPicked(b.id)}
              title={b.name}
              text={[b.address, b.city].filter(Boolean).join(", ")}
              aside={coords && b.latitude != null ? `${distanceKm(coords, { lat: b.latitude, lng: b.longitude })} km` : null}
            />
          ))}
        </Options>
      )}

      {branch && (km != null && cost == null ? (
        <Result $muted>
          <Info size={20} aria-hidden="true" />
          <span>Estás a {km} km y enviamos hasta {store.shippingRadiusKm} km de la sucursal. Puedes comprar y <b>retirar gratis</b> en {branch.name}, o <a href={branch.whatsappUrl ?? store.whatsappUrl} target="_blank" rel="noreferrer">escribirnos por WhatsApp</a> para un envío especial.</span>
        </Result>
      ) : (
        <Result>
          <CircleCheck size={20} aria-hidden="true" />
          <span>
            <b>{branch.name}.</b>{" "}
            {km != null
              ? <>Estás a {km} km: envío a domicilio {formatBs(cost)}, o retiro gratis en la sucursal.</>
              : <>Envío a domicilio de {costRangeLabel(store.shippingTiers)} según la distancia (hasta {store.shippingRadiusKm} km), o retiro gratis en la sucursal.</>}
          </span>
        </Result>
      ))}

      <Button size="xl" block onClick={confirm} disabled={!picked}>
        Comprar en {branch?.name ?? "esta sucursal"}
      </Button>
    </Box>
  );
}

const Box = styled.div`
  display: flex; flex-direction: column; gap: 1rem;
  padding: 2rem;
  h2 { font-size: 1.75rem; font-weight: 700; letter-spacing: -0.03em; padding-right: 3rem; }
  > p { margin-top: -0.5rem; font-size: 0.9375rem; color: ${({ theme }) => theme.colors.textSecondary}; }
  ${({ theme }) => theme.media.mobile} { padding: 1.5rem 1.25rem; }
`;
const Or = styled.p`font-size: 0.875rem; font-weight: 600; margin-top: 0.5rem;`;
const Options = styled.div`display: flex; flex-direction: column; gap: 0.5rem; max-height: 18rem; overflow-y: auto;`;
const Result = styled.div`
  display: flex; gap: 0.75rem;
  padding: 1rem 1.125rem;
  border-radius: ${({ theme }) => theme.radii.lg};
  background: ${({ theme, $muted }) => ($muted ? theme.colors.surfaceAlt : theme.colors.surface)};
  font-size: 0.9375rem; line-height: 1.5;
  svg { flex-shrink: 0; margin-top: 0.125rem; color: ${({ theme }) => theme.colors.primary}; }
  b { font-weight: 600; }
  a { font-weight: 600; }
`;
const Error = styled.p`font-size: 0.875rem; color: ${({ theme }) => theme.colors.danger};`;
