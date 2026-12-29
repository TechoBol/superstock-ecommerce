import styled from "styled-components";
import { typeTitle } from "@/components/ui/Typography";
import { Main, SplitLayout } from "@/components/ui/Layout";
import { OrderSummary } from "@/components/order/OrderSummary";
import { ORDER_STATUS } from "@/constants/orders";
import { orderTotals } from "@/utils/orders";
import { slotLabel } from "@/utils/slots";
import { useStoreInfo } from "@/hooks/useStoreInfo";
import { SuccessHero } from "@/components/ui/SuccessHero";

/**
 * Cabecera (ícono + título + "Pedido SS-x · estado") y resumen del pedido al lado.
 * tone="success": check animado con halo (badgeRef para que la celebración salga de ahí).
 */
export function PaymentShell({ order, icon: Icon, tone = "info", title, statusLabel, badgeRef, children }) {
  const line = <>Pedido {order.code} · <b>{statusLabel ?? ORDER_STATUS[order.status]?.label}</b></>;
  return (
    <Main>
      {tone === "success" ? (
        <SuccessTop><SuccessHero badgeRef={badgeRef} title={title} subtitle={line} /></SuccessTop>
      ) : (
        <Head>
          <IconCircle $tone={tone}><Icon size={30} aria-hidden="true" /></IconCircle>
          <h1>{title}</h1>
          <p>{line}</p>
        </Head>
      )}
      <SplitLayout>
        <Body>{children}</Body>
        <OrderSummary items={order.items} totals={orderTotals(order)} footer={<DeliveryLine order={order} />} />
      </SplitLayout>
    </Main>
  );
}

export function DeliveryLine({ order }) {
  const store = useStoreInfo();
  const d = order.delivery ?? {};
  return (
    <Delivery>
      {d.method === "pickup" ? (
        <><b>Retiro en tienda</b><span>{store.address}</span></>
      ) : (
        <>
          <b>Entrega: {d.slot ? slotLabel(d.slot) : "coordinamos por WhatsApp"}</b>
          {d.address && <span>{d.address.street}, {d.address.zone}</span>}
        </>
      )}
    </Delivery>
  );
}

export const Card = styled.section`
  padding: 2rem;
  border-radius: ${({ theme }) => theme.radii["2xl"]};
  border: 1px solid ${({ theme }) => theme.colors.border};
  h2 { font-size: 1.5rem; font-weight: 700; letter-spacing: -0.025em; }
  ${({ theme }) => theme.media.mobile} { padding: 1.25rem; }
`;
export const Steps = styled.ol`
  list-style: none; padding: 0; margin: 1.25rem 0 0;
  display: flex; flex-direction: column; gap: 0.875rem;
  counter-reset: s;
  li { display: flex; gap: 0.75rem; font-size: 0.9375rem; line-height: 1.5; counter-increment: s; }
  li::before {
    content: counter(s);
    flex-shrink: 0; width: 1.75rem; height: 1.75rem; display: grid; place-items: center;
    border-radius: 50%; background: ${({ theme }) => theme.colors.surface};
    font-size: 0.8125rem; font-weight: 700; color: ${({ theme }) => theme.colors.primary};
  }
`;
export const Ctas = styled.div`
  display: flex; flex-wrap: wrap; gap: 0.75rem; margin-top: 1.5rem;
  ${({ theme }) => theme.media.mobile} { > * { flex: 1 1 100%; } }
`;

const Head = styled.div`
  text-align: center; max-width: 45rem; margin: 1rem auto 2.5rem;
  h1 { margin-top: 1.25rem; ${typeTitle} }
  p { margin-top: 0.625rem; font-size: 1rem; color: ${({ theme }) => theme.colors.textSecondary}; b { color: ${({ theme }) => theme.colors.ink}; font-weight: 600; } }
`;
const SuccessTop = styled.div`max-width: 45rem; margin: 0 auto 2.5rem;`;
const IconCircle = styled.div`
  width: 4.5rem; height: 4.5rem; margin: 0 auto;
  display: grid; place-items: center; border-radius: 50%;
  background: ${({ theme, $tone }) => ($tone === "success" ? theme.colors.primaryBg : $tone === "danger" ? theme.colors.dangerBg : theme.colors.surface)};
  color: ${({ theme, $tone }) => ($tone === "success" ? theme.colors.onPrimary : $tone === "danger" ? theme.colors.danger : theme.colors.primary)};
`;
const Body = styled.div`display: flex; flex-direction: column; gap: 1.25rem; min-width: 0;`;
const Delivery = styled.div`
  margin-top: 1.25rem; padding-top: 1rem;
  border-top: 1px solid ${({ theme }) => theme.colors.border};
  b { display: block; font-size: 0.875rem; font-weight: 600; }
  span { display: block; margin-top: 0.125rem; font-size: 0.8125rem; color: ${({ theme }) => theme.colors.textSecondary}; }
`;
