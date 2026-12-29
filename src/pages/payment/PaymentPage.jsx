import { useCallback, useEffect, useRef, useState } from "react";
import styled from "styled-components";
import { useNavigate, useParams } from "react-router-dom";
import { QrCode, Clock, Download, Share2, TimerOff, RotateCw, MessageCircle, ShieldCheck, Store, CirclePause, FlaskConical } from "lucide-react";
import { PaymentsPausedNotice } from "@/components/payment/PaymentsPausedNotice";
import { Button } from "@/components/ui/Button";
import { Notice, PageLoader, Spinner } from "@/components/ui/Feedback";
import { QrImage } from "@/components/payment/QrImage";
import { useCountdown } from "@/hooks/useCountdown";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { createQr, getPaymentStatus, testPay } from "@/services/orderService";
import { useAuthStore } from "@/stores/authStore";
import { notify } from "@/stores/uiStore";
import { ROUTES } from "@/constants/routes";
import { useStoreInfo } from "@/hooks/useStoreInfo";
import { QR_TTL_MINUTES } from "@/constants/orders";
import { formatBs } from "@/utils/format";
import { orderTotal, reservedUntil, isToday } from "@/utils/orders";
import { PaymentShell, Card, Steps, Ctas } from "./PaymentShell";

const POLL_MS = 3000;
const PAUSED_POLL_MS = 30_000;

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
  // Modo prueba: solo cuentas autorizadas en el servidor de pruebas (el backend decide)
  const testMode = useAuthStore((s) => Boolean(s.user?.testPayments));
  const [simulating, setSimulating] = useState(false);
  const simulate = useCallback(async () => {
    setSimulating(true);
    try {
      await testPay(code);
      navigate(ROUTES.paymentDone(code), { replace: true });
    } catch (err) {
      notify(err.message, "danger");
      setSimulating(false);
    }
  }, [code, navigate]);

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
      if (err.data?.code === "PAYMENTS_PAUSED") await check().catch(() => {}); // muestra "pagos en pausa"
      else notify(err.message, "danger");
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
        // En modo prueba no se genera el QR solo: se elige simular o generarlo
        if (res.status === "none" && !res.paused && testMode) setState({ status: "test", order: res.order });
        else if (res.status === "none" && !res.paused) newQr();
        else apply(res);
      })
      .catch((err) => alive && setState({ status: "error", error: err }));
    return () => { alive = false; };
    // testMode solo se lee al entrar: si cambia después no se vuelve a pedir el QR
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code, apply, newQr]);

  // Mientras espera, preguntar al banco cada pocos segundos
  useEffect(() => {
    if (state.status !== "waiting") return;
    const t = setInterval(() => check().catch(() => {}), POLL_MS);
    return () => clearInterval(t);
  }, [state.status, check]);

  // Pagos en pausa (pasarela desactivada): se revisa cada 30 s y, al reactivarse
  // sin QR vigente, se genera solo
  const paused = Boolean(state.paused) && ["none", "expired"].includes(state.status);
  useEffect(() => {
    if (!paused) return undefined;
    const t = setInterval(() => {
      getPaymentStatus(code)
        .then((res) => (res.status === "none" && !res.paused ? newQr() : apply(res)))
        .catch(() => {});
    }, PAUSED_POLL_MS);
    return () => clearInterval(t);
  }, [paused, code, apply, newQr]);

  if (state.status === "error") throw state.error;
  if (state.status === "test") {
    return (
      <PaymentShell order={state.order} icon={FlaskConical} title="Modo prueba." statusLabel="Pendiente de pago">
        <TestPanel onSimulate={simulate} simulating={simulating} onRealQr={newQr} generating={regenerating} />
      </PaymentShell>
    );
  }
  if (state.status === "none" && state.paused) return <Paused order={state.order} />;
  if (state.status === "loading" || state.status === "none") return <PageLoader />;
  if (state.status === "expired") return <Expired order={state.order} onNewQr={newQr} loading={regenerating} onVerify={check} paused={Boolean(state.paused)} />;
  return (
    <Waiting
      order={state.order}
      payment={state.payment}
      onExpire={check}
      onNewQr={newQr}
      test={testMode && <TestPanel compact onSimulate={simulate} simulating={simulating} />}
    />
  );
}

/**
 * Panel solo para pruebas: simula el pago (crea la venta y sigue el pedido como
 * si el banco hubiera confirmado) o genera el QR real.
 */
function TestPanel({ onSimulate, simulating, onRealQr, generating, compact }) {
  return (
    <TestBox $compact={compact}>
      <TestHead>
        <FlaskConical size={20} aria-hidden="true" />
        <b>Modo prueba</b>
        <span>Solo lo ve tu cuenta</span>
      </TestHead>
      {!compact && (
        <p>
          "Simular pago" salta el QR y procesa el pedido como si el banco lo hubiera confirmado: se crea la venta, se descuenta el
          stock y el pedido sigue su camino. La venta queda marcada como <b>PAGO DE PRUEBA</b>.
        </p>
      )}
      <TestActions $compact={compact}>
        <Button size={compact ? "md" : "lg"} onClick={onSimulate} loading={simulating}>Simular pago</Button>
        {onRealQr && <Button size="lg" variant="outline" onClick={onRealQr} loading={generating} disabled={simulating}>Generar QR real</Button>}
      </TestActions>
    </TestBox>
  );
}

function Waiting({ order, payment, onExpire, onNewQr, test }) {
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
    const text = `Pago del pedido ${order.code} en Rhinocons: ${formatBs(total)}`;
    if (navigator.share) await navigator.share({ title: "QR de pago", text }).catch(() => {});
    else {
      await navigator.clipboard.writeText(text);
      notify("Datos del pago copiados");
    }
  };

  const urgent = totalMs < 2 * 60 * 1000;
  return (
    <PaymentShell order={order} icon={QrCode} title="Escanea el QR para pagar." statusLabel="Esperando pago">
      {test}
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
        Apartamos tus productos mientras el QR está vigente. Si vence sin pago, se liberan y puedes generar uno nuevo desde tu pedido.
      </Notice>
    </PaymentShell>
  );
}

function Paused({ order }) {
  const until = reservedUntil(order);
  return (
    <PaymentShell order={order} icon={CirclePause} title="Pagos en pausa." statusLabel="Pago pendiente">
      <PaymentsPausedNotice>
        Tu pedido queda guardado hasta las{" "}
        <b>{until.toLocaleTimeString("es-BO", { hour: "2-digit", minute: "2-digit" })}{isToday(until) ? " de hoy" : ""}</b>.
        Cuando se reactiven, esta página genera tu QR sola: no necesitas recargarla.
      </PaymentsPausedNotice>
    </PaymentShell>
  );
}

function Expired({ order, onNewQr, loading, onVerify, paused }) {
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
      {paused && <PaymentsPausedNotice>Podrás generar un QR nuevo cuando se reactiven. Si ya pagaste con el anterior, no pagues de nuevo.</PaymentsPausedNotice>}
      <Card>
        <h2>Tu pedido sigue guardado.</h2>
        <Text>
          Cada QR vale {QR_TTL_MINUTES} minutos por seguridad. Genera uno nuevo y paga el mismo monto: <b>{formatBs(orderTotal(order))}</b>.
          Al generarlo apartamos otra vez tus productos (si siguen en stock). Guardamos tu pedido hasta las <b>{untilText}</b>.
        </Text>
        <Ctas>
          <Button size="lg" onClick={onNewQr} loading={loading} disabled={paused}><RotateCw size={18} aria-hidden="true" />{paused ? "Pagos en pausa" : "Generar nuevo QR"}</Button>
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

/* Panel de pruebas: borde punteado para que nunca se confunda con la interfaz normal */
const TestBox = styled.section`
  margin-bottom: ${({ $compact }) => ($compact ? "1.25rem" : "0")};
  padding: ${({ $compact }) => ($compact ? "1rem 1.25rem" : "1.5rem 1.75rem")};
  border: 2px dashed ${({ theme }) => theme.colors.sage};
  border-radius: ${({ theme }) => theme.radii["2xl"]};
  background: ${({ theme }) => theme.colors.surfaceAlt};
  > p { margin-top: 0.75rem; font-size: 0.9375rem; line-height: 1.55; color: ${({ theme }) => theme.colors.textSecondary}; b { color: ${({ theme }) => theme.colors.ink}; } }
  ${({ $compact }) => $compact && `display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0.75rem;`}
`;
const TestHead = styled.div`
  display: flex; flex-wrap: wrap; align-items: center; gap: 0.5rem;
  svg { color: ${({ theme }) => theme.colors.primary}; }
  b { font-size: 1rem; font-weight: 700; }
  span { font-size: 0.8125rem; color: ${({ theme }) => theme.colors.textSecondary}; }
`;
const TestActions = styled.div`
  display: flex; flex-wrap: wrap; gap: 0.75rem;
  margin-top: ${({ $compact }) => ($compact ? "0" : "1.25rem")};
  ${({ theme }) => theme.media.mobile} { flex-direction: column; align-items: stretch; width: 100%; }
`;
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
  ${({ theme }) => theme.media.mobile} { flex: 1 1 100%; }
  > svg, > img { max-width: calc(100% - 1.5rem); height: auto; aspect-ratio: 1; padding: 0.75rem; border-radius: 1rem; border: 1px solid ${({ theme }) => theme.colors.border}; background: ${({ theme }) => theme.qr.bg}; box-sizing: content-box; }
`;
const QrActions = styled.div`
  display: flex; flex-wrap: wrap; justify-content: center; gap: 0.5rem; margin-top: 0.875rem;
  ${({ theme }) => theme.media.mobile} { align-self: stretch; > * { flex: 1 1 8rem; } }
`;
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
