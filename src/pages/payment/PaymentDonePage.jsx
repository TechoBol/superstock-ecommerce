import { useEffect, useRef } from "react";
import styled, { useTheme } from "styled-components";
import { Navigate, useParams } from "react-router-dom";
import { CircleCheck, FileDown, MessageCircle, Mail } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Notice, PageLoader } from "@/components/ui/Feedback";
import { OrderTimeline } from "@/components/order/OrderTimeline";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { useOrder } from "@/hooks/useOrder";
import { useAuthStore } from "@/stores/authStore";
import { docLabel } from "@/constants/billing";
import { ROUTES } from "@/constants/routes";
import { useStoreInfo } from "@/hooks/useStoreInfo";
import { PaymentShell, Card, Ctas } from "./PaymentShell";
import { celebrate, hasCelebrated, markCelebrated, originOf } from "@/utils/halo";

export default function PaymentDonePage() {
  const store = useStoreInfo();
  useDocumentTitle("Pago confirmado");
  const { code } = useParams();
  const { data: order, loading, error } = useOrder(code);
  const user = useAuthStore((s) => s.user);
  const theme = useTheme();
  const badge = useRef(null);
  const paid = Boolean(order) && order.status !== "pending_payment";

  // Primera vez que ve su pago confirmado: halo + confeti desde el check
  useEffect(() => {
    if (!paid || hasCelebrated(`paid:${code}`)) return undefined;
    const id = window.setTimeout(() => {
      markCelebrated(`paid:${code}`);
      celebrate({ origin: originOf(badge.current), theme });
    }, 650);
    return () => window.clearTimeout(id);
  }, [paid, code, theme]);

  if (loading && !order) return <PageLoader />;
  if (error) throw error;
  if (order.status === "pending_payment") return <Navigate to={ROUTES.payment(code)} replace />;

  const firstName = (user?.firstName ?? order.contact?.name ?? "").split(" ")[0];
  const email = order.billing?.email || user?.email;

  return (
    <PaymentShell order={order} icon={CircleCheck} tone="success" badgeRef={badge} title={`¡Gracias${firstName ? `, ${firstName}` : ""}! Tu pago está confirmado.`}>
      <Card>
        <h2>Estado de tu pedido</h2>
        <Timeline><OrderTimeline order={order} /></Timeline>
        <Notice icon={Mail}>
          {email ? <>Te enviamos la confirmación y la factura electrónica a <b>{email}</b>. </> : null}
          También te avisaremos por WhatsApp cuando el pedido {order.delivery?.method === "pickup" ? "esté listo para retirar" : "salga"}.
        </Notice>
      </Card>
      <Links>
        <LinkCard href={order.invoiceUrl ?? "#"} target="_blank" rel="noreferrer" aria-disabled={!order.invoiceUrl} onClick={(e) => !order.invoiceUrl && e.preventDefault()}>
          <FileDown size={22} aria-hidden="true" />
          <span><b>Descargar factura PDF</b>{order.billing && <small>{docLabel(order.billing)}</small>}</span>
        </LinkCard>
        <LinkCard href={store.whatsappUrl} target="_blank" rel="noreferrer">
          <MessageCircle size={22} aria-hidden="true" />
          <span><b>Ayuda por WhatsApp</b><small>{store.hours}</small></span>
        </LinkCard>
      </Links>
      <Ctas>
        <Button size="lg" to={ROUTES.order(order.code)}>Ver mi pedido</Button>
        <Button size="lg" variant="outline" to={ROUTES.home}>Seguir comprando</Button>
      </Ctas>
    </PaymentShell>
  );
}

const Timeline = styled.div`margin: 1.5rem 0;`;
const Links = styled.div`display: grid; grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr)); gap: 0.75rem;`;
const LinkCard = styled.a`
  display: flex; align-items: center; gap: 0.875rem;
  padding: 1.125rem 1.25rem; border-radius: 1rem;
  border: 1px solid ${({ theme }) => theme.colors.border};
  color: ${({ theme }) => theme.colors.ink};
  &[aria-disabled="true"] { opacity: 0.6; cursor: default; }
  svg { flex-shrink: 0; color: ${({ theme }) => theme.colors.primary}; }
  b { display: block; font-size: 0.9375rem; font-weight: 600; }
  small { display: block; margin-top: 0.125rem; font-size: 0.8125rem; color: ${({ theme }) => theme.colors.textSecondary}; }
  &:hover:not([aria-disabled="true"]) { background: ${({ theme }) => theme.colors.surfaceAlt}; color: ${({ theme }) => theme.colors.ink}; }
`;
