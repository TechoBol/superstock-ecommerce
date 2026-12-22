import { useState } from "react";
import styled from "styled-components";
import { LocateFixed, CircleCheck, Info } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Segment } from "@/components/ui/Navigation";
import { Spinner } from "@/components/ui/Feedback";
import { useAsync } from "@/hooks/useAsync";
import { getZones } from "@/services/catalogService";
import { useZoneStore } from "@/stores/zoneStore";
import { STORE } from "@/constants/store";

const OTHER = { id: "other", name: "Otro lugar", covered: false };

/** "¿Dónde recibes tu pedido?": elige municipio (o ubicación) y muestra si llega el envío. */
export function ZonePicker({ onDone }) {
  const { data: zones } = useAsync(getZones, []);
  const current = useZoneStore((s) => s.zone);
  const setZone = useZoneStore((s) => s.setZone);
  const [picked, setPicked] = useState(current);
  const [locating, setLocating] = useState(false);
  const [geoError, setGeoError] = useState("");

  const covered = zones?.filter((z) => z.covered) ?? [];

  const locateMe = () => {
    if (!navigator.geolocation) {
      setGeoError("Tu navegador no permite usar la ubicación. Elige tu municipio.");
      return;
    }
    setLocating(true);
    setGeoError("");
    navigator.geolocation.getCurrentPosition(
      () => {
        // El backend debería resolver lat/lng → municipio (GET /store/zones/resolve). Mientras, Cercado.
        setPicked(covered[0]);
        setLocating(false);
      },
      () => {
        setGeoError("No pudimos obtener tu ubicación. Elige tu municipio.");
        setLocating(false);
      },
      { timeout: 8000 },
    );
  };

  const confirm = () => {
    setZone(picked);
    onDone?.();
  };

  return (
    <Box>
      <h2 id="zona-t">¿Dónde recibes tu pedido?</h2>
      <p>Así te mostramos si te llega a domicilio y cuánto cuesta el envío.</p>

      <Button variant="soft" block onClick={locateMe} loading={locating}>
        {!locating && <LocateFixed size={18} aria-hidden="true" />}Usar mi ubicación actual
      </Button>
      {geoError && <Error role="alert">{geoError}</Error>}

      <Or>O elige tu municipio en Cochabamba</Or>
      {!zones ? (
        <Spinner />
      ) : (
        <Options role="radiogroup" aria-labelledby="zona-t">
          {[...covered, OTHER].map((z) => (
            <Segment key={z.id} type="button" role="radio" aria-checked={picked?.id === z.id} $active={picked?.id === z.id} onClick={() => setPicked(z)}>
              {z.name}
            </Segment>
          ))}
        </Options>
      )}

      {picked && (picked.covered ? (
        <Result>
          <CircleCheck size={20} aria-hidden="true" />
          <span><b>Sí llegamos a {picked.name}.</b> Envío a domicilio Bs. {STORE.shippingCost}, o retiro gratis en tienda. Eliges el día y el horario al pagar.</span>
        </Result>
      ) : (
        <Result $muted>
          <Info size={20} aria-hidden="true" />
          <span>Por ahora enviamos solo hasta {STORE.shippingRadiusKm} km de la tienda. Puedes comprar igual y retirar gratis en la tienda, o <a href={STORE.whatsappUrl} target="_blank" rel="noreferrer">escribirnos por WhatsApp</a> para coordinar un envío especial.</span>
        </Result>
      ))}

      <Button size="xl" block onClick={confirm} disabled={!picked}>
        {picked?.covered ? `Comprar con envío a ${picked.name}` : "Continuar con retiro en tienda"}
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
const Options = styled.div`display: flex; flex-wrap: wrap; gap: 0.5rem;`;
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
