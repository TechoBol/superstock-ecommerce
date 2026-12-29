import { useEffect, useRef, useState } from "react";
import styled, { useTheme } from "styled-components";
import { useParams, useSearchParams } from "react-router-dom";
import { MapPin, MessageCircle, Phone, ShieldCheck } from "lucide-react";
import { Logo } from "@/components/layout/Logo";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Form";
import { Notice, PageLoader } from "@/components/ui/Feedback";
import { useAsync } from "@/hooks/useAsync";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { confirmDelivery, getDelivery } from "@/services/deliveryService";
import { SuccessHero } from "@/components/ui/SuccessHero";
import { AFTER_REVEAL_MS, celebrate, haloReveal, originOf } from "@/utils/halo";

/**
 * Página del repartidor (enlace por WhatsApp, sin cuenta): ve a dónde va y,
 * en la puerta, escribe el PIN que le dice el cliente para marcar la entrega.
 */
export default function CourierPage() {
  useDocumentTitle("Entrega de pedido");
  const { code } = useParams();
  const [search] = useSearchParams();
  const t = search.get("t") ?? "";
  const { data, loading, error, setData } = useAsync(() => getDelivery(code, t), [code, t]);
  const [pin, setPin] = useState("");
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState("");
  const [celebrating, setCelebrating] = useState(false);
  const theme = useTheme();

  const confirm = async (e) => {
    e.preventDefault();
    const origin = originOf(e.currentTarget.querySelector("input")); // la ola sale del PIN
    setSending(true);
    setMessage("");
    try {
      const res = await confirmDelivery(code, t, pin);
      // La pantalla de "entrega confirmada" entra con la ola de halo
      haloReveal(() => {
        setData(res);
        setCelebrating(true);
      }, { origin, colors: theme.halo, slow: true });
    } catch (err) {
      setMessage(err.message);
      setPin("");
      if (err.status === 423) setData((d) => ({ ...d, state: "locked" }));
      if (err.status === 410) setData((d) => ({ ...d, state: "expired" }));
      if (err.data?.code === "PIN_WRONG") setData((d) => ({ ...d, attemptsLeft: Math.max(0, (d.attemptsLeft ?? 1) - 1) }));
    } finally {
      setSending(false);
    }
  };

  if (loading && !data) return <PageLoader />;

  return (
    <Page>
      <Bar><Logo /></Bar>
      <Body>
        {error || !data ? (
          <Notice tone="danger" title="Enlace no válido">Pide a la sucursal que te envíe el enlace otra vez.</Notice>
        ) : (
          <Delivery d={data} code={code} celebrating={celebrating} pin={pin} setPin={setPin} sending={sending} message={message} onSubmit={confirm} />
        )}
      </Body>
    </Page>
  );
}

const digits = (v) => String(v ?? "").replace(/\D/g, "");

function Delivery({ d, code, celebrating, pin, setPin, sending, message, onSubmit }) {
  const maps = d.coords ? `https://www.google.com/maps/dir/?api=1&destination=${d.coords.lat},${d.coords.lng}` : null;
  const tel = digits(d.phone) || null;
  const branchTel = digits(d.branch?.phone) || null;

  if (d.state === "delivered") return <Delivered d={d} celebrating={celebrating} />;

  return (
    <>
      <Head>
        <small>Pedido {code}</small>
        <h1>Entrega para {d.receiver}</h1>
        {d.courier && <p>Repartidor: {d.courier} · {d.branch?.name}</p>}
      </Head>

      <Card>
        <h2><MapPin size={18} aria-hidden="true" />Dirección</h2>
        <p><b>{[d.address?.street, d.address?.zone].filter(Boolean).join(", ")}</b></p>
        {d.address?.reference && <p>{d.address.reference}</p>}
        <Row>
          {maps && <Button size="sm" href={maps}><MapPin size={16} aria-hidden="true" />Cómo llegar</Button>}
          {tel && <Button size="sm" variant="outline" href={`tel:${tel}`}><Phone size={16} aria-hidden="true" />Llamar</Button>}
          {tel && (
            <Button size="sm" variant="outline" href={`https://wa.me/${tel.length === 8 ? `591${tel}` : tel}?text=${encodeURIComponent(`Hola, soy el repartidor de Rhinocons con tu pedido ${d.code}.`)}`}>
              <MessageCircle size={16} aria-hidden="true" />WhatsApp
            </Button>
          )}
        </Row>
      </Card>

      {d.state === "active" ? (
        <Card as="form" onSubmit={onSubmit}>
          <h2><ShieldCheck size={18} aria-hidden="true" />Confirmar la entrega</h2>
          <p>Entrega el pedido y pide al cliente su <b>PIN de 4 dígitos</b>. Escríbelo aquí.</p>
          <PinInput
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={4}
            value={pin}
            onChange={(e) => setPin(digits(e.target.value))}
            aria-label="PIN del cliente"
            placeholder="••••"
          />
          {message && <Notice tone="danger">{message}</Notice>}
          <Button type="submit" size="lg" disabled={pin.length !== 4} loading={sending}>Confirmar entrega</Button>
          <Small>Quedan {d.attemptsLeft} intento(s). Si el cliente no tiene el PIN, llama a la sucursal.</Small>
        </Card>
      ) : (
        <Notice tone="warning" title={d.state === "locked" ? "PIN bloqueado" : d.state === "expired" ? "Enlace vencido" : "Este pedido ya no está en camino"}>
          {d.state === "locked"
            ? "Hubo demasiados PIN equivocados. Llama a la sucursal para confirmar la entrega."
            : "Llama a la sucursal para confirmar la entrega."}
        </Notice>
      )}

      {branchTel && (
        <Row>
          <Button variant="ghost" href={`tel:${branchTel}`}><Phone size={16} aria-hidden="true" />Llamar a {d.branch.name}</Button>
        </Row>
      )}
    </>
  );
}

/** Entrega confirmada: check animado y, si se acaba de confirmar, halo + confeti. */
function Delivered({ d, celebrating }) {
  const theme = useTheme();
  const badge = useRef(null);
  useEffect(() => {
    if (!celebrating) return undefined;
    const id = window.setTimeout(() => celebrate({ origin: originOf(badge.current), theme }), AFTER_REVEAL_MS); // cuando la ola terminó de pasar
    return () => window.clearTimeout(id);
  }, [celebrating, theme]);
  return (
    <Done>
      <SuccessHero
        badgeRef={badge}
        title="¡Entrega confirmada!"
        subtitle={<>Pedido <b>{d.code}</b> entregado a {d.receiver ?? "el cliente"}. ¡Buen trabajo! Ya puedes cerrar esta página.</>}
      />
    </Done>
  );
}

const Page = styled.div`min-height: 100vh; display: flex; flex-direction: column; background: ${({ theme }) => theme.colors.bg};`;
const Bar = styled.header`padding: 1rem 1.25rem; border-bottom: 1px solid ${({ theme }) => theme.colors.borderSoft};`;
const Body = styled.main`
  width: 100%; max-width: 32rem; margin: 0 auto; padding: 1.25rem 1rem 3rem;
  display: flex; flex-direction: column; gap: 1rem;
`;
const Head = styled.div`
  small { font-size: 0.8125rem; color: ${({ theme }) => theme.colors.textSecondary}; }
  h1 { margin: 0.25rem 0; font-size: 1.5rem; font-weight: 700; letter-spacing: -0.02em; color: ${({ theme }) => theme.colors.ink}; }
  p { font-size: 0.875rem; color: ${({ theme }) => theme.colors.textSecondary}; }
`;
const Card = styled.section`
  display: flex; flex-direction: column; gap: 0.625rem;
  padding: 1rem 1.125rem; border-radius: 1rem;
  background: ${({ theme }) => theme.colors.surface};
  h2 { display: flex; align-items: center; gap: 0.5rem; font-size: 1rem; font-weight: 700; color: ${({ theme }) => theme.colors.ink}; }
  h2 svg { color: ${({ theme }) => theme.colors.primary}; }
  p { font-size: 0.9375rem; line-height: 1.5; color: ${({ theme }) => theme.colors.textSecondary}; }
  b { color: ${({ theme }) => theme.colors.ink}; }
`;
const Row = styled.div`display: flex; flex-wrap: wrap; gap: 0.5rem;`;
const PinInput = styled(Input)`
  && { height: 4rem; font-size: 2rem; font-weight: 700; letter-spacing: 0.6em; text-align: center; padding-left: 0.6em; font-variant-numeric: tabular-nums; }
`;
const Small = styled.p`&& { font-size: 0.8125rem; }`;
const Done = styled.div`padding: 2rem 0;`;
