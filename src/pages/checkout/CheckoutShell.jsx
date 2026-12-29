import styled from "styled-components";
import { ChevronDown } from "lucide-react";
import { Main, SplitLayout } from "@/components/ui/Layout";
import { PageTitle, PageSubtitle } from "@/components/ui/Typography";
import { OrderSummary } from "@/components/order/OrderSummary";
import { useCheckoutTotals } from "@/hooks/useCheckoutTotals";
import { usePaymentsPaused } from "@/hooks/usePaymentsPaused";
import { PaymentsPausedNotice } from "@/components/payment/PaymentsPausedNotice";
import { formatBs } from "@/utils/format";

/**
 * Estructura del checkout: formulario a la izquierda y "Tu pedido" fijo a la
 * derecha (con el botón de pagar en summaryFooter). En tablet y celular el
 * resumen va arriba, plegado en una línea con el total.
 */
export function CheckoutShell({ title, subtitle, children, onSubmit, summaryFooter }) {
  const { items, totals } = useCheckoutTotals();
  const paused = usePaymentsPaused();
  const units = items.reduce((n, i) => n + i.qty, 0);
  return (
    <Main>
      <PageTitle>{title}</PageTitle>
      {subtitle && <PageSubtitle>{subtitle}</PageSubtitle>}
      {paused && <PausedBox><PaymentsPausedNotice>Puedes completar tus datos; el botón de pagar se habilita cuando se reactiven.</PaymentsPausedNotice></PausedBox>}
      <MobileSummary>
        <summary>
          <span>Tu pedido · {units} {units === 1 ? "producto" : "productos"}</span>
          <b>{formatBs(totals.total)}</b>
          <ChevronDown size={18} aria-hidden="true" />
        </summary>
        <OrderSummary items={items} totals={totals} editable />
      </MobileSummary>
      <SplitLayout>
        <Form onSubmit={(e) => { e.preventDefault(); onSubmit?.(); }} noValidate>{children}</Form>
        <DesktopSummary>
          <OrderSummary items={items} totals={totals} editable footer={summaryFooter} />
        </DesktopSummary>
      </SplitLayout>
    </Main>
  );
}

const PausedBox = styled.div`margin-top: 1.5rem;`;
const DesktopSummary = styled.div`
  align-self: stretch;
  > aside { top: 1.5rem; }
  ${({ theme }) => theme.media.tablet} { display: none; }
`;
const MobileSummary = styled.details`
  display: none;
  margin-top: 1.5rem;
  border-radius: ${({ theme }) => theme.radii["2xl"]};
  background: ${({ theme }) => theme.colors.surfaceAlt};
  ${({ theme }) => theme.media.tablet} { display: block; }
  > summary {
    display: flex; align-items: center; gap: 0.75rem;
    min-height: 3.5rem; padding: 0 1.25rem;
    cursor: pointer; list-style: none;
    font-size: 0.9375rem;
    &::-webkit-details-marker { display: none; }
    span { flex: 1; font-weight: 600; }
    svg { color: ${({ theme }) => theme.colors.textSecondary}; transition: transform 0.2s ease; }
  }
  &[open] > summary svg { transform: rotate(180deg); }
  /* El resumen de adentro ya trae su fondo: sin doble caja */
  > aside { padding-top: 0; background: transparent; }
`;
const Form = styled.form`display: flex; flex-direction: column; gap: 2.5rem;`;

/** Bloque con título ("Tus datos", "Dirección de entrega"…). */
export function Block({ title, aside, children }) {
  return (
    <section>
      <BlockHead>
        <h2>{title}</h2>
        {aside}
      </BlockHead>
      <BlockBody>{children}</BlockBody>
    </section>
  );
}

const BlockHead = styled.div`
  display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 0.5rem 1rem;
  h2 { font-size: 1.5rem; font-weight: 700; letter-spacing: -0.025em; }
  > span, > p { font-size: 0.875rem; color: ${({ theme }) => theme.colors.textSecondary}; }
`;
const BlockBody = styled.div`display: flex; flex-direction: column; gap: 0.875rem; margin-top: 1.125rem;`;

export const Actions = styled.div`
  display: flex; flex-wrap: wrap-reverse; align-items: center; justify-content: space-between; gap: 1rem;
  padding-top: 0.5rem;
  /* Celular: el botón principal a todo el ancho (fácil de tocar con el pulgar) y "Atrás" debajo, centrado */
  ${({ theme }) => theme.media.mobile} {
    flex-direction: column-reverse; align-items: stretch; gap: 1.25rem;
    > button, > a:last-child { width: 100%; }
    > a:first-child:not(:last-child) { align-self: center; }
  }
`;
