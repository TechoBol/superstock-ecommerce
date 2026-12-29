import { useEffect, useLayoutEffect, useRef, useState } from "react";
import styled, { useTheme } from "styled-components";
import { useParams } from "react-router-dom";
import { MessageCircle, Truck, FileDown } from "lucide-react";
import { Main, SplitLayout } from "@/components/ui/Layout";
import { Breadcrumbs } from "@/components/ui/Navigation";
import { PageTitle, PageSubtitle } from "@/components/ui/Typography";
import { Button, LinkButton } from "@/components/ui/Button";
import { Badge, PageLoader } from "@/components/ui/Feedback";
import { Modal, OverlayHeader, CloseButton } from "@/components/ui/Overlay";
import { OrderTimeline } from "@/components/order/OrderTimeline";
import { OrderLines } from "@/components/order/OrderLines";
import { TotalsTable } from "@/components/order/OrderSummary";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { useOrder } from "@/hooks/useOrder";
import { useReorder } from "@/hooks/useReorder";
import { cancelOrder, getOrder } from "@/services/orderService";
import { SuccessHero } from "@/components/ui/SuccessHero";
import { AFTER_REVEAL_MS, celebrate, haloReveal, hasCelebrated, markCelebrated, originOf } from "@/utils/halo";
import { useIsLoggedIn } from "@/stores/authStore";
import { watchOrder } from "@/services/orderLive";
import { notify } from "@/stores/uiStore";
import { docLabel } from "@/constants/billing";
import { ORDER_STATUS } from "@/constants/orders";
import { ROUTES } from "@/constants/routes";
import { useStoreInfo } from "@/hooks/useStoreInfo";
import { longDate } from "@/utils/format";
import { orderTotals } from "@/utils/orders";
import { slotLabel } from "@/utils/slots";

export default function OrderPage() {
  const { code } = useParams();
  useDocumentTitle(`Pedido ${code}`);
  const { data: order, loading, error, setData } = useOrder(code);
  const [arrived, setArrived] = useState(false); // se entregó mientras miraba la página
  useLiveDelivery(order, setData, setArrived);
  if (loading && !order) return <PageLoader />;
  if (error) throw error;
  return <OrderDetail order={order} onChange={setData} arrived={arrived} />;
}

const LIVE = ["pending_payment", "payment_review", "paid", "preparing", "ready", "shipping"];
const DONE = ["delivered", "picked_up"];
/** Respaldo por si el canal en vivo no conecta (red que bloquea websockets) */
const FALLBACK_POLL_MS = 30_000;

/**
 * Mientras el pedido está en curso, la página se actualiza sola:
 *  - en vivo: el backend avisa por socket apenas cambia (watchOrder),
 *  - al volver a la pestaña o desbloquear el celular,
 *  - y cada 30 s como respaldo.
 * Si se entrega (el repartidor escribió el PIN), la pantalla cambia con la ola
 * de halo saliendo del PIN. Si en ese momento la pestaña no estaba a la vista,
 * la ola espera a que vuelvas para que la veas.
 */
function useLiveDelivery(order, setData, setArrived) {
  const theme = useTheme();
  const status = order?.status;
  const code = order?.code;
  useEffect(() => {
    if (!code || !LIVE.includes(status)) return undefined;
    let alive = true;
    let busy = false;
    let pending = null; // entregado con la pestaña oculta: se muestra al volver

    const reveal = (fresh) => {
      const origin = originOf(document.querySelector("[data-halo-origin]"));
      haloReveal(() => {
        setData(fresh);
        setArrived(true);
      }, { origin, colors: theme.halo, slow: true });
    };

    const refresh = async () => {
      if (busy) return;
      busy = true;
      try {
        const fresh = await getOrder(code);
        if (!alive) return;
        if (DONE.includes(fresh.status)) {
          if (document.hidden) pending = fresh;
          else reveal(fresh);
        } else if (fresh.status !== status) setData(fresh);
      } catch {
        /* sin red: se intenta en el próximo aviso */
      } finally {
        busy = false;
      }
    };

    const onVisible = () => {
      if (document.hidden) return;
      if (pending) {
        const fresh = pending;
        pending = null;
        reveal(fresh);
      } else refresh();
    };

    const stopWatching = watchOrder(code, refresh);
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("focus", onVisible);
    const id = window.setInterval(() => !document.hidden && refresh(), FALLBACK_POLL_MS);
    return () => {
      alive = false;
      stopWatching();
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("focus", onVisible);
      window.clearInterval(id);
    };
  }, [code, status, setData, setArrived, theme]);
}

/** "¡Tu pedido llegó!": check animado y, la primera vez que lo ve, halo + confeti. */
function Arrived({ order, arrived }) {
  const theme = useTheme();
  const badge = useRef(null);
  const pickup = order.status === "picked_up";
  // Llegó mientras miraba: subir hasta el mensaje antes de que entre la ola
  useLayoutEffect(() => {
    if (arrived) badge.current?.scrollIntoView({ block: "center" });
  }, [arrived]);
  useEffect(() => {
    const key = `done:${order.code}`;
    if (!arrived && hasCelebrated(key)) return undefined;
    const id = window.setTimeout(() => {
      markCelebrated(key);
      celebrate({ origin: originOf(badge.current), theme });
    }, arrived ? AFTER_REVEAL_MS : 650); // si entró con la ola, esperar a que pase
    return () => window.clearTimeout(id);
  }, [arrived, order.code, theme]);
  return (
    <ArrivedCard>
      <SuccessHero
        size="md"
        as="div"
        badgeRef={badge}
        title={pickup ? "¡Ya lo tienes!" : "¡Tu pedido llegó!"}
        subtitle={<>Gracias por comprar en Rhinocons. Que lo disfrutes.{order.invoiceUrl ? " Tu factura está abajo, cuando la necesites." : ""}</>}
      />
    </ArrivedCard>
  );
}

function OrderDetail({ order, onChange, arrived }) {
  const store = useStoreInfo();
  const loggedIn = useIsLoggedIn();
  const { reorder, loading: reordering } = useReorder();
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const status = ORDER_STATUS[order.status];
  const d = order.delivery ?? {};
  const pickup = d.method === "pickup";
  const wa = (msg) => `${store.whatsappUrl}?text=${encodeURIComponent(msg)}`;

  const cancel = async () => {
    setCancelling(true);
    try {
      onChange(await cancelOrder(order.code));
      notify("Cancelamos tu pedido. No se te cobró nada.");
      setConfirmCancel(false);
    } catch (err) {
      notify(err.message, "danger");
    } finally {
      setCancelling(false);
    }
  };

  const crumbs = [{ label: "Inicio", to: ROUTES.home }];
  if (loggedIn) crumbs.push({ label: "Mi cuenta", to: ROUTES.account }, { label: "Mis pedidos", to: ROUTES.accountOrders });
  crumbs.push({ label: order.code });

  return (
    <Main>
      <Breadcrumbs items={crumbs} />
      <Head>
        <div>
          <Title>Pedido {order.code}.</Title>
          <PageSubtitle>Hecho el {longDate(order.createdAt)} · <Badge $tone={status.tone}>{status.label}</Badge></PageSubtitle>
        </div>
        <Actions>
          {order.status === "pending_payment" ? (
            <Button to={ROUTES.payment(order.code)}>Pagar ahora</Button>
          ) : (
            <Button onClick={() => reorder(order)} loading={reordering}>Volver a comprar</Button>
          )}
          <Button variant="outline" href={wa(`Hola, tengo una consulta sobre el pedido ${order.code}.`)}><MessageCircle size={18} aria-hidden="true" />Ayuda por WhatsApp</Button>
        </Actions>
      </Head>

      <SplitLayout>
        <Body>
          {DONE.includes(order.status) && <Arrived order={order} arrived={arrived} />}
          <Card>
            {order.status === "cancelled" ? (
              <Estimate><span>Pedido cancelado</span><b>{order.note ?? "No se te cobró nada."}</b></Estimate>
            ) : (
              <>
                <Estimate>
                  <span>{pickup ? "Retiro" : "Entrega estimada"}</span>
                  <b>
                    {order.status === "pending_payment" || order.status === "payment_review"
                      ? order.note ?? "Cuando confirmemos tu pago"
                      : pickup
                        ? `En la tienda${store.hours ? `, ${store.hours.toLowerCase()}` : ""}`
                        : d.slot
                          ? slotLabel(d.slot)
                          : "Coordinamos el día por WhatsApp"}
                  </b>
                </Estimate>
                <OrderTimeline order={order} />
                {d.driver && order.status === "shipping" && (
                  <Driver>
                    <Truck size={22} aria-hidden="true" />
                    <span>
                      Te lo lleva <b>{d.courier?.name ?? d.driver}</b>
                      {d.courier && <small>{[d.courier.vehicle, d.courier.plate && `placa ${d.courier.plate}`].filter(Boolean).join(" · ")}</small>}
                    </span>
                    {d.courier?.phone ? (
                      <Button size="sm" variant="outline" href={`https://wa.me/591${d.courier.phone}?text=${encodeURIComponent(`Hola, soy el cliente del pedido ${order.code}.`)}`}>Escribir al repartidor</Button>
                    ) : (
                      <Button size="sm" variant="outline" href={wa(`Hola, soy cliente del pedido ${order.code}.`)}>Escribir a la tienda</Button>
                    )}
                    {d.pin && (
                      <Pin data-halo-origin>
                        <small>Tu PIN de entrega</small>
                        <strong aria-label={`PIN ${d.pin.split("").join(" ")}`}>{d.pin}</strong>
                        <small>Dáselo al repartidor solo cuando tengas el pedido en tus manos. Si sus datos no coinciden, no lo recibas y escríbenos.</small>
                      </Pin>
                    )}
                  </Driver>
                )}
              </>
            )}
          </Card>
          <Card>
            <h2>Productos</h2>
            <OrderLines items={order.items} />
          </Card>
        </Body>

        <Aside>
          <AsideBlock>
            <h2>Entrega</h2>
            {pickup ? (
              <p>Retiro en tienda · {store.address}{d.pickup?.name ? <><br />Recoge: {d.pickup.name}</> : null}</p>
            ) : (
              <p>
                {d.address?.alias ? `${d.address.alias} · ` : ""}{[d.address?.street, d.address?.zone].filter(Boolean).join(", ")}
                {d.address?.receiver && <><br />Recibe: {d.address.receiver}{d.address.phone ? ` · ${d.address.phone}` : ""}</>}
              </p>
            )}
          </AsideBlock>
          <AsideBlock>
            <h2>Pago y factura</h2>
            <p>
              {order.paidAt
                ? `Pagado con QR el ${new Date(order.paidAt).toLocaleDateString("es-BO", { day: "numeric", month: "short" })} a las ${new Date(order.paidAt).toLocaleTimeString("es-BO", { hour: "2-digit", minute: "2-digit" })}`
                : order.status === "cancelled" ? "Sin pago" : "Pago pendiente con QR"}
              {order.billing && <><br />Factura a {order.billing.name} · {docLabel(order.billing)}</>}
            </p>
            {order.invoiceUrl && <InvoiceLink href={order.invoiceUrl} target="_blank" rel="noreferrer"><FileDown size={16} aria-hidden="true" />Descargar factura (PDF)</InvoiceLink>}
          </AsideBlock>
          <AsideBlock>
            <h2>Resumen</h2>
            <TotalsTable totals={orderTotals(order)} />
          </AsideBlock>
          {order.status === "pending_payment" ? (
            <Note>¿Cambiaste de idea? <LinkButton $danger onClick={() => setConfirmCancel(true)}>Cancelar pedido</LinkButton></Note>
          ) : ["paid", "preparing"].includes(order.status) ? (
            <Note>Para cancelar un pedido ya pagado, <a href={wa(`Hola, quiero cancelar el pedido ${order.code}.`)} target="_blank" rel="noreferrer">escríbenos por WhatsApp</a>: te devolvemos el dinero.</Note>
          ) : order.status === "shipping" ? (
            <Note>Tu pedido ya está en camino, así que no se puede cancelar desde aquí. Si hay algún problema, <a href={wa(`Hola, tengo un problema con el pedido ${order.code}.`)} target="_blank" rel="noreferrer">escríbenos por WhatsApp</a>.</Note>
          ) : null}
        </Aside>
      </SplitLayout>

      <Modal open={confirmCancel} onClose={() => setConfirmCancel(false)} label="Cancelar pedido" width="28rem">
        <OverlayHeader>¿Cancelar el pedido {order.code}?<CloseButton onClick={() => setConfirmCancel(false)} /></OverlayHeader>
        <ModalBody>
          <p>Liberamos los productos y el QR deja de funcionar. Como no pagaste, no se te cobra nada.</p>
          <Actions>
            <Button variant="danger" onClick={cancel} loading={cancelling}>Sí, cancelar</Button>
            <Button variant="outline" onClick={() => setConfirmCancel(false)}>No, mantener</Button>
          </Actions>
        </ModalBody>
      </Modal>
    </Main>
  );
}

const Head = styled.div`
  display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 1.25rem;
  margin-top: 1.25rem;
`;
const Title = styled(PageTitle)``;
const Actions = styled.div`
  display: flex; flex-wrap: wrap; gap: 0.75rem;
  ${({ theme }) => theme.media.mobile} { width: 100%; > * { flex: 1 1 100%; } }
`;
const Body = styled.div`display: flex; flex-direction: column; gap: 1.25rem; min-width: 0;`;
const Card = styled.section`
  padding: 1.75rem;
  border-radius: ${({ theme }) => theme.radii["2xl"]};
  border: 1px solid ${({ theme }) => theme.colors.border};
  h2 { font-size: 1.375rem; font-weight: 700; letter-spacing: -0.02em; margin-bottom: 0.5rem; }
  ${({ theme }) => theme.media.mobile} { padding: 1.25rem; }
`;
const Estimate = styled.div`
  margin-bottom: 1.5rem;
  span { display: block; font-size: 0.875rem; color: ${({ theme }) => theme.colors.textSecondary}; }
  b { display: block; margin-top: 0.25rem; font-size: 1.375rem; font-weight: 700; letter-spacing: -0.02em; text-transform: none; }
`;
const Driver = styled.div`
  display: flex; flex-wrap: wrap; align-items: center; gap: 0.75rem;
  margin-top: 1.5rem; padding: 1rem 1.125rem; border-radius: 1rem;
  background: ${({ theme }) => theme.colors.surface};
  font-size: 0.9375rem;
  svg { color: ${({ theme }) => theme.colors.primary}; }
  span { flex: 1 1 12rem; }
  span small { display: block; margin-top: 0.125rem; color: ${({ theme }) => theme.colors.textSecondary}; font-size: 0.8125rem; }
  b { font-weight: 600; }
`;
const ArrivedCard = styled.section`
  padding: 0.5rem 1.5rem 1.75rem;
  border-radius: ${({ theme }) => theme.radii["2xl"]};
  background: ${({ theme }) => theme.colors.surfaceAlt};
  overflow: hidden;
`;
const Pin = styled.div`
  flex: 1 1 100%;
  display: flex; flex-direction: column; align-items: center; gap: 0.25rem;
  padding: 0.875rem 1rem; border-radius: 0.75rem; text-align: center;
  background: ${({ theme }) => theme.colors.bg};
  strong { font-size: 2rem; font-weight: 700; letter-spacing: 0.5em; margin-right: -0.5em; color: ${({ theme }) => theme.colors.ink}; font-variant-numeric: tabular-nums; }
  small { font-size: 0.8125rem; color: ${({ theme }) => theme.colors.textSecondary}; max-width: 30rem; }
`;
const Aside = styled.aside`
  display: flex; flex-direction: column; gap: 1rem;
  position: sticky; top: 1.5rem;
  ${({ theme }) => theme.media.mobile} { position: static; }
`;
const AsideBlock = styled.section`
  padding: 1.375rem 1.5rem; border-radius: ${({ theme }) => theme.radii.xl};
  background: ${({ theme }) => theme.colors.surfaceAlt};
  h2 { font-size: 1.0625rem; font-weight: 700; }
  p { margin-top: 0.5rem; font-size: 0.875rem; line-height: 1.6; color: ${({ theme }) => theme.colors.textSecondary}; }
  > div { margin-top: 0.5rem; padding-top: 0; border-top: 0; }
`;
const InvoiceLink = styled.a`
  display: inline-flex; align-items: center; gap: 0.375rem; margin-top: 0.75rem;
  font-size: 0.875rem; font-weight: 600;
`;
const Note = styled.p`
  font-size: 0.8125rem; line-height: 1.55; color: ${({ theme }) => theme.colors.textSecondary};
  a { font-weight: 600; }
`;
const ModalBody = styled.div`
  padding: 1.5rem;
  p { font-size: 0.9375rem; line-height: 1.55; color: ${({ theme }) => theme.colors.textSecondary}; margin-bottom: 1.25rem; }
`;
