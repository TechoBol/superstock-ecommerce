import { useState } from "react";
import styled from "styled-components";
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
import { cancelOrder } from "@/services/orderService";
import { useIsLoggedIn } from "@/stores/authStore";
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
  if (loading && !order) return <PageLoader />;
  if (error) throw error;
  return <OrderDetail order={order} onChange={setData} />;
}

function OrderDetail({ order, onChange }) {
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
          <Card>
            {order.status === "cancelled" ? (
              <Estimate><span>Pedido cancelado</span><b>{order.note ?? "No se te cobró nada."}</b></Estimate>
            ) : (
              <>
                <Estimate>
                  <span>{pickup ? "Retiro" : "Entrega estimada"}</span>
                  <b>
                    {order.status === "pending_payment"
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
                    <span>Te lo lleva <b>{d.driver}</b></span>
                    <Button size="sm" variant="outline" href={wa(`Hola, soy cliente del pedido ${order.code}.`)}>Escribir al repartidor</Button>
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
const Actions = styled.div`display: flex; flex-wrap: wrap; gap: 0.75rem;`;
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
  b { font-weight: 600; }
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
