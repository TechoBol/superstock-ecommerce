import styled from "styled-components";
import { Outlet } from "react-router-dom";
import { Logo } from "./Logo";
import { SlimFooter } from "./Footer";
import { TextLink } from "@/components/ui/Button";
import { ROUTES } from "@/constants/routes";

/** Layout de iniciar sesión / crear cuenta / recuperar: encabezado mínimo y caja centrada. */
export function AuthLayout() {
  return (
    <Page>
      <Bar>
        <Inner>
          <Logo />
          <TextLink to={ROUTES.home} $size="0.875rem">‹ Volver a la tienda</TextLink>
        </Inner>
      </Bar>
      <Body>
        <Outlet />
      </Body>
      <SlimFooter />
    </Page>
  );
}

const Page = styled.div`min-height: 100vh; display: flex; flex-direction: column;`;
const Bar = styled.header`border-bottom: 1px solid ${({ theme }) => theme.colors.borderSoft};`;
const Inner = styled.div`
  max-width: ${({ theme }) => theme.layout.maxWidth};
  margin: 0 auto;
  padding: 1.125rem ${({ theme }) => theme.layout.gutter};
  display: flex; align-items: center; justify-content: space-between; gap: 1rem;
`;
const Body = styled.main`
  flex: 1;
  display: flex;
  justify-content: center;
  padding: 4rem 1.5rem 5rem;
  ${({ theme }) => theme.media.mobile} { padding: 2.5rem 1rem 3rem; }
`;

/** Caja del formulario de autenticación (ancho 440). */
export const AuthCard = styled.div`
  width: 100%;
  max-width: ${({ $wide }) => ($wide ? "32.5rem" : "27.5rem")};
`;
