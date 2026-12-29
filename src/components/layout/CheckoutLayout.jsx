import styled from "styled-components";
import { Outlet } from "react-router-dom";
import { Lock } from "lucide-react";
import { Logo } from "./Logo";
import { SlimFooter } from "./Footer";

/**
 * Layout del checkout y del pago: sin menú (para no distraer), solo el logo y
 * "Compra segura". El checkout es una sola página, así que ya no hay pasos.
 */
export function CheckoutLayout() {
  return (
    <Page>
      <Bar>
        <Inner>
          <Logo />
          <Secure><Lock size={16} aria-hidden="true" />Compra segura</Secure>
        </Inner>
      </Bar>
      <Outlet />
      <SlimFooter variant="checkout" />
    </Page>
  );
}

const Page = styled.div`min-height: 100vh; display: flex; flex-direction: column;`;
const Bar = styled.header`border-bottom: 1px solid ${({ theme }) => theme.colors.borderSoft};`;
const Inner = styled.div`
  max-width: ${({ theme }) => theme.layout.maxWidth};
  margin: 0 auto;
  padding: 1rem ${({ theme }) => theme.layout.gutter};
  display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 1rem;
`;
const Secure = styled.span`
  display: inline-flex; align-items: center; gap: 0.5rem;
  font-size: 0.875rem; color: ${({ theme }) => theme.colors.textSecondary};
`;
