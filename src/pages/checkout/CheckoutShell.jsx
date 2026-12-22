import styled from "styled-components";
import { Main, SplitLayout } from "@/components/ui/Layout";
import { PageTitle, PageSubtitle } from "@/components/ui/Typography";
import { OrderSummary } from "@/components/order/OrderSummary";
import { useCheckoutTotals } from "@/hooks/useCheckoutTotals";

/** Estructura común de los 3 pasos: título, formulario a la izquierda y "Tu pedido" a la derecha. */
export function CheckoutShell({ title, subtitle, children, onSubmit }) {
  const { items, totals } = useCheckoutTotals();
  return (
    <Main>
      <PageTitle>{title}</PageTitle>
      {subtitle && <PageSubtitle>{subtitle}</PageSubtitle>}
      <SplitLayout>
        <Form onSubmit={(e) => { e.preventDefault(); onSubmit?.(); }} noValidate>{children}</Form>
        <OrderSummary items={items} totals={totals} editable />
      </SplitLayout>
    </Main>
  );
}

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
`;
