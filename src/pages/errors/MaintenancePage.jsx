import styled from "styled-components";
import { Wrench, MessageCircle } from "lucide-react";
import { Logo } from "@/components/layout/Logo";
import { SlimFooter } from "@/components/layout/Footer";
import { Button } from "@/components/ui/Button";
import { useCountdown } from "@/hooks/useCountdown";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { ROUTES } from "@/constants/routes";
import { useStoreInfo } from "@/hooks/useStoreInfo";

/**
 * Mantenimiento programado. La hora de regreso se configura en el panel
 * (StoreSettings.maintenanceUntil) o con VITE_MAINTENANCE_UNTIL (ISO, ej.
 * 2026-12-23T06:00); sin ella se muestra sin cuenta regresiva.
 */
const ENV_UNTIL = import.meta.env.VITE_MAINTENANCE_UNTIL;

export default function MaintenancePage() {
  const store = useStoreInfo();
  const UNTIL = store.maintenanceUntil ?? ENV_UNTIL;
  useDocumentTitle("Mantenimiento");
  return (
    <Page>
      <Bar><Logo /></Bar>
      <Body>
        <Icon><Wrench size={36} strokeWidth={1.6} aria-hidden="true" /></Icon>
        <h1>Estamos mejorando la tienda.</h1>
        <p>
          Hacemos una actualización programada para que comprar sea más rápido.
          {UNTIL && <> Volvemos hoy a las <b>{new Date(UNTIL).toLocaleTimeString("es-BO", { hour: "2-digit", minute: "2-digit" })}</b>.</>}
        </p>
        {UNTIL && <Timer until={UNTIL} />}
        <Ctas>
          <Button size="lg" href={store.whatsappUrl}><MessageCircle size={18} aria-hidden="true" />Pedir por WhatsApp</Button>
          <Button size="lg" variant="outline" to={ROUTES.contact}>Ver tienda y horarios</Button>
        </Ctas>
        <Note>Tu carrito y tus pedidos están guardados. Las entregas de hoy siguen su curso normal.</Note>
      </Body>
      <SlimFooter />
    </Page>
  );
}

function Timer({ until }) {
  const { hours, minutes, seconds } = useCountdown(until);
  return (
    <Clock role="timer">
      {[[hours, "horas"], [minutes, "min"], [seconds, "seg"]].map(([n, l]) => (
        <div key={l}><b>{String(n).padStart(2, "0")}</b><span>{l}</span></div>
      ))}
    </Clock>
  );
}

const Page = styled.div`min-height: 100vh; display: flex; flex-direction: column; background: ${({ theme }) => theme.colors.white};`;
const Bar = styled.header`padding: 1.125rem 1.5rem; border-bottom: 1px solid ${({ theme }) => theme.colors.borderSoft};`;
const Body = styled.main`
  flex: 1; max-width: 40rem; margin: 0 auto; padding: 5rem 1.5rem; text-align: center;
  h1 { margin-top: 1.5rem; font-size: 3rem; font-weight: 700; letter-spacing: -0.045em; line-height: 1.06; }
  > p { margin-top: 1rem; font-size: 1.125rem; line-height: 1.55; color: ${({ theme }) => theme.colors.textSecondary}; b { color: ${({ theme }) => theme.colors.ink}; } }
  ${({ theme }) => theme.media.mobile} { padding-top: 3rem; h1 { font-size: 2.125rem; } }
`;
const Icon = styled.div`
  width: 5.5rem; height: 5.5rem; margin: 0 auto;
  display: grid; place-items: center; border-radius: 50%;
  background: ${({ theme }) => theme.colors.surface}; color: ${({ theme }) => theme.colors.primary};
`;
const Clock = styled.div`
  display: flex; justify-content: center; gap: 0.625rem; margin-top: 2rem;
  > div { min-width: 5rem; padding: 0.875rem 0.5rem; border-radius: 1rem; background: ${({ theme }) => theme.colors.ink}; color: ${({ theme }) => theme.colors.white}; }
  b { display: block; font-size: 2.125rem; font-weight: 700; font-variant-numeric: tabular-nums; }
  span { font-size: 0.75rem; color: ${({ theme }) => theme.colors.onDark}; }
`;
const Ctas = styled.div`display: flex; flex-wrap: wrap; justify-content: center; gap: 0.75rem; margin-top: 2rem;`;
const Note = styled.p`&& { margin-top: 2rem; font-size: 0.875rem; color: ${({ theme }) => theme.colors.textSecondary}; }`;
