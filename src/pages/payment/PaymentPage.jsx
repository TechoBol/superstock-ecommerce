import { useCallback, useEffect, useRef, useState } from "react";
import styled from "styled-components";
import { useNavigate, useParams } from "react-router-dom";
import { QrCode, Clock, Download, Share2, TimerOff, RotateCw, MessageCircle, ShieldCheck, Store } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Notice, PageLoader, Spinner } from "@/components/ui/Feedback";
import { QrImage } from "@/components/payment/QrImage";
import { useCountdown } from "@/hooks/useCountdown";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { createQr, getPaymentStatus } from "@/services/orderService";
import { notify } from "@/stores/uiStore";
import { ROUTES } from "@/constants/routes";
import { useStoreInfo } from "@/hooks/useStoreInfo";
import { QR_TTL_MINUTES } from "@/constants/orders";
import { formatBs } from "@/utils/format";
import { orderTotal, reservedUntil, isToday } from "@/utils/orders";
import { PaymentShell, Card, Steps, Ctas } from "./PaymentShell";

const POLL_MS = 3000;

/**
 * Pago con QR. Pide el QR al entrar, consulta el estado cada 3 s y:
 * pagado → /confirmado · rechazado → /no-completado · vencido → muestra "El QR venció".
 */
export default function PaymentPage() {
  useDocumentTitle("Paga con QR");
  const { code } = useParams();
  const navigate = useNavigate();
  const [state, setState] = useState({ status: "loading" });
  const [regenerating, setRegenerating] = useState(false);

  const apply = useCallback((res) => {
    if (res.status === "paid") navigate(ROUTES.paymentDone(code), { replace: true });
    else if (res.status === "failed") navigate(ROUTES.paymentFailed(code), { replace: true });
    else setState(res);
    return res;
  }, [code, navigate]);

  const check = useCallback(() => getPaymentStatus(code).then(apply), [code, apply]);

  const newQr = useCallback(async () => {
    setRegenerating(true);
    try {
      await createQr(code);
      await check();
    } catch (err) {
      notify(err.message, "danger");
    } finally {
      setRegenerating(false);
    }
  }, [code, check]);

  // Al entrar: si no hay QR vigente, generar uno
  useEffect(() => {
    let alive = true;
    getPaymentStatus(code)
      .then((res) => {
        if (!alive) return;
        if (res.status === "none") newQr();
        else apply(res);
      })
      .catch((err) => alive && setState({ status: "error", error: err }));
    return () => { alive = false; };
  }, [code, apply, newQr]);

  // Mientras espera, preguntar al banco cada pocos segundos
  useEffect(() => {
    if (state.status !== "waiting") return;
    const t = setInterval(() => check().catch(() => {}), POLL_MS);
    return () => clearInterval(t);
  }, [state.status, check]);

  if (state.status === "error") throw state.error;
  if (state.status === "loading" || state.status === "none") return <PageLoader />;
  if (state.status === "expired") return <Expired order={state.order} onNewQr={newQr} loading={regenerating} onVerify={check} />;
  return <Waiting order={state.order} payment={state.payment} onExpire={check} onNewQr={newQr} />;
}

function Waiting({ order, payment, onExpire, onNewQr }) {
  const store = useStoreInfo();
  const { minutes, seconds, done, totalMs } = useCountdown(payment.expiresAt);
  const qrRef = useRef(null);
  const total = orderTotal(order);

  useEffect(() => {
    if (done) onExpire();
  }, [done, onExpire]);

  const download = () => {
    const a = document.createElement("a");
    if (payment.image) {
      a.href = payment.image;
    } else {
      const svg = qrRef.current?.querySelector("svg");
      a.href = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(svg)], { type: "image/svg+xml" }));
    }
    a.download = `QR-${order.code}.${payment.image ? "png" : "svg"}`;
    a.click();
  };

  const share = async () => {
    const text = `Pago del pedido ${order.code} en SuperStock: ${formatBs(total)}`;
    if (navigator.share) await navigator.share({ title: "QR de pago", text }).catch(() => {});
    else {
      await navigator.clipboard.writeText(text);
      notify("Datos del pago copiados");
    }
  };

  const urgent = totalMs < 2 * 60 * 1000;
  return (
    <PaymentShell order={order} icon={QrCode} title="Escanea el QR para pagar." statusLabel="Esperando pago">
      <Card>
        <QrHead>
          <h2>Paga con QR</h2>
          <Timer $urgent={urgent} role="timer" aria-live="off">
            <Clock size={16} aria-hidden="true" />Vence en {String(minutes).padStart(2, "0")}:{String(seconds).padStart(2, "0")}
          </Timer>
        </QrHead>
        <QrLayout>
          <QrBox ref={qrRef}>
            <QrImage image={payment.image} payload={payment.qrPayload} />
            <QrActions>
              <Button variant="outline" size="sm" onClick={download}><Download size={16} aria-hidden="true" />Descargar QR</Button>
              <Button variant="outline" size="sm" onClick={share}><Share2 size={16} aria-hidden="true" />Compartir</Button>
            </QrActions>
            <Hint>¿Estás en el celular? Descárgalo y súbelo en la app de tu banco.</Hint>
          </QrBox>
          <div>
            <Amount>
              <span>Monto exacto a pagar</span>
              <b>{formatBs(total)}</b>
            </Amount>
            <WaitingLine role="status"><Spinner aria-hidden="true" />Esperando la confirmación de tu banco…</WaitingLine>
            <Steps>
              <li><span>Abre la app de tu banco y elige <b>Pagar con QR</b>.</span></li>
              <li><span>Escanea el código o súbelo desde tu galería.</span></li>
              <li><span>Confirma el pago. Esta página se actualiza sola: no necesitas enviar comprobante.</span></li>
            </Steps>
          </div>
        </QrLayout>
        <Help>
          <span>¿Se venció el tiempo? <button type="button" onClick={onNewQr}>Generar un nuevo QR</button></span>
          <span>¿Problemas con el pago? <a href={store.whatsappUrl} target="_blank" rel="noreferrer">Escríbenos por WhatsApp</a></span>
        </Help>
      </Card>
      <Notice icon={ShieldCheck}>
        Guardamos tus productos mientras pagas. Si el QR vence sin pago, se liberan y puedes generar uno nuevo desde Mis pedidos.
      </Notice>
    </PaymentShell>
  );
}

function Expired({ order, onNewQr, loading, onVerify }) {
  const store = useStoreInfo();
  const navigate = useNavigate();
  const [verifying, setVerifying] = useState(false);
  const until = reservedUntil(order);
  const untilText = `${until.toLocaleTimeString("es-BO", { hour: "2-digit", minute: "2-digit" })}${isToday(until) ? " de hoy" : ` del ${until.toLocaleDateString("es-BO", { day: "numeric", month: "short" })}`}`;

  const verify = async () => {
    setVerifying(true);
    const res = await onVerify().catch(() => null);
    setVerifying(false);
    if (res?.status !== "paid") notify("Todavía no vemos tu pago. Si ya pagaste, envíanos el comprobante por WhatsApp.");
  };

  return (
    <PaymentShell order={order} icon={TimerOff} title="El QR venció." statusLabel="Pago pendiente">
      <Card>
        <h2>Tus productos siguen reservados.</h2>
        <Text>
          Cada QR vale {QR_TTL_MINUTES} minutos por seguridad. Genera uno nuevo y paga el mismo monto: <b>{formatBs(orderTotal(order))}</b>.
          Guardamos tu pedido hasta las <b>{untilText}</b>.
        </Text>
        <Ctas>
          <Button size="lg" onClick={onNewQr} loading={loading}><RotateCw size={18} aria-hidden="true" />Generar nuevo QR</Button>
          <Button size="lg" variant="outline" onClick={() => navigate(ROUTES.order(order.code))}>Revisar mi pedido</Button>
        </Ctas>
        <Paid>
          <h3>¿Ya pagaste con el QR anterior?</h3>
          <Text>No pagues de nuevo. A veces el banco tarda unos minutos en avisarnos. Verifica el pago o envíanos tu comprobante y confirmamos tu pedido.</Text>
          <Ctas>
            <Button variant="soft" onClick={verify} loading={verifying}>Ya pagué, verificar pago</Button>
            <Button variant="ghost" href={`${store.whatsappUrl}?text=${encodeURIComponent(`Hola, ya pagué el pedido ${order.code}. Adjunto el comprobante.`)}`}>
              <MessageCircle size={18} aria-hidden="true" />Enviar comprobante por WhatsApp
            </Button>
          </Ctas>
        </Paid>
      </Card>
      {order.delivery?.method === "home" && (
        <Notice icon={Store}>
          ¿Prefieres pagar en la tienda? <a href={`${store.whatsappUrl}?text=${encodeURIComponent(`Hola, quiero cambiar el pedido ${order.code} a retiro en tienda.`)}`} target="_blank" rel="noreferrer">Escríbenos</a> y lo cambiamos a retiro: pagas con QR en caja al recoger.
        </Notice>
      )}
    </PaymentShell>
  );
}

const QrHead = styled.div`display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0.75rem;`;
const Timer = styled.span`
  display: inline-flex; align-items: center; gap: 0.375rem;
  padding: 0.375rem 0.75rem; border-radius: ${({ theme }) => theme.radii.pill};
  background: ${({ theme, $urgent }) => ($urgent ? theme.colors.dangerBg : theme.colors.surface)};
  color: ${({ theme, $urgent }) => ($urgent ? theme.colors.danger : theme.colors.ink)};
  font-size: 0.875rem; font-weight: 600; font-variant-numeric: tabular-nums;
`;
const QrLayout = styled.div`
  display: flex; flex-wrap: wrap; gap: 2rem; margin-top: 1.5rem;
  > div:last-child { flex: 1 1 16rem; min-width: 0; }
`;
const QrBox = styled.div`
  flex: 0 1 17rem; display: flex; flex-direction: column; align-items: center;
  color: ${({ theme }) => theme.colors.ink};
  > svg, > img { padding: 0.75rem; border-radius: 1rem; border: 1px solid ${({ theme }) => theme.colors.border}; background: #fff; box-sizing: content-box; }
`;
const QrActions = styled.div`display: flex; gap: 0.5rem; margin-top: 0.875rem;`;
const Hint = styled.p`margin-top: 0.625rem; text-align: center; font-size: 0.8125rem; color: ${({ theme }) => theme.colors.textSecondary};`;
const Amount = styled.div`
  padding: 1.125rem 1.25rem; border-radius: 1rem; background: ${({ theme }) => theme.colors.surface};
  span { display: block; font-size: 0.875rem; color: ${({ theme }) => theme.colors.textSecondary}; }
  b { display: block; margin-top: 0.25rem; font-size: 2.25rem; font-weight: 700; letter-spacing: -0.03em; }
`;
const WaitingLine = styled.p`
  display: flex; align-items: center; gap: 0.625rem; margin-top: 1rem;
  font-size: 0.9375rem; font-weight: 500;
  > div { width: 1.125rem; height: 1.125rem; margin: 0; }
`;
const Help = styled.div`
  display: flex; flex-wrap: wrap; justify-content: space-between; gap: 0.5rem 1.5rem;
  margin-top: 1.75rem; padding-top: 1.25rem; border-top: 1px solid ${({ theme }) => theme.colors.border};
  font-size: 0.875rem; color: ${({ theme }) => theme.colors.textSecondary};
  a, button { border: 0; background: none; padding: 0; font: inherit; font-weight: 600; color: ${({ theme }) => theme.colors.primary}; cursor: pointer; text-decoration: underline; }
`;
const Text = styled.p`
  margin-top: 0.75rem; font-size: 0.9375rem; line-height: 1.6; color: ${({ theme }) => theme.colors.textSecondary};
  b { color: ${({ theme }) => theme.colors.ink}; font-weight: 600; }
`;
const Paid = styled.div`
  margin-top: 2rem; padding-top: 1.5rem; border-top: 1px solid ${({ theme }) => theme.colors.border};
  h3 { font-size: 1.125rem; font-weight: 600; }
`;
