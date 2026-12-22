import styled, { css } from "styled-components";
import { Link, Outlet, useLocation } from "react-router-dom";
import { Check, Lock } from "lucide-react";
import { Logo } from "./Logo";
import { SlimFooter } from "./Footer";
import { ROUTES } from "@/constants/routes";

const STEPS = [
  { to: ROUTES.checkoutDelivery, label: "Entrega" },
  { to: ROUTES.checkoutBilling, label: "Facturación" },
  { to: ROUTES.checkoutReview, label: "Revisar y pagar" },
];

/**
 * Layout del checkout y del pago: sin menú (para no distraer), con los pasos
 * en el centro y "Compra segura". En las páginas de pago no se muestran los pasos.
 */
export function CheckoutLayout() {
  const { pathname } = useLocation();
  const current = STEPS.findIndex((s) => s.to === pathname);

  return (
    <Page>
      <Bar>
        <Inner>
          <Logo />
          <Center>
            {current >= 0 && (
              <Steps aria-label="Pasos de la compra">
                {STEPS.map((step, i) => {
                  const done = i < current;
                  const active = i === current;
                  const content = (
                    <>
                      <Bullet $state={done ? "done" : active ? "active" : "todo"}>
                        {done ? <Check size={16} aria-hidden="true" /> : i + 1}
                      </Bullet>
                      <StepLabel $active={active}>{step.label}</StepLabel>
                    </>
                  );
                  return (
                    <StepGroup key={step.to}>
                      {i > 0 && <Connector $done={i <= current} aria-hidden="true" />}
                      {done ? <StepLink to={step.to}>{content}</StepLink> : <StepItem aria-current={active ? "step" : undefined}>{content}</StepItem>}
                    </StepGroup>
                  );
                })}
              </Steps>
            )}
          </Center>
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
const Center = styled.div`
  flex: 1 1 32.5rem;
  display: flex;
  justify-content: center;
  ${({ theme }) => theme.media.tablet} { order: 3; flex-basis: 100%; }
`;
const Steps = styled.nav`display: flex; align-items: center; gap: 0.625rem; white-space: nowrap;`;
const StepGroup = styled.div`display: flex; align-items: center; gap: 0.625rem;`;
const stepBase = css`display: flex; align-items: center; gap: 0.625rem; min-height: 2.75rem;`;
const StepLink = styled(Link)`${stepBase}`;
const StepItem = styled.span`${stepBase}`;
const Bullet = styled.span`
  width: 2rem; height: 2rem;
  display: grid; place-items: center;
  border-radius: 50%;
  font-size: 0.875rem; font-weight: 700;
  border: 1.5px solid ${({ theme, $state }) => ($state === "todo" ? theme.colors.sage : theme.colors.primary)};
  background: ${({ theme, $state }) => ($state === "todo" ? theme.colors.white : theme.colors.primary)};
  color: ${({ theme, $state }) => ($state === "todo" ? theme.colors.textSecondary : theme.colors.white)};
`;
const StepLabel = styled.span`
  font-size: 0.9375rem;
  font-weight: ${({ $active }) => ($active ? 600 : 500)};
  color: ${({ theme }) => theme.colors.ink};
  ${({ theme }) => theme.media.mobile} { display: ${({ $active }) => ($active ? "inline" : "none")}; }
`;
const Connector = styled.span`
  width: 3.5rem;
  height: 2px;
  background: ${({ theme, $done }) => ($done ? theme.colors.primary : theme.colors.border)};
  ${({ theme }) => theme.media.mobile} { width: 1rem; }
`;
const Secure = styled.span`
  display: inline-flex; align-items: center; gap: 0.5rem;
  font-size: 0.875rem; color: ${({ theme }) => theme.colors.textSecondary};
`;
