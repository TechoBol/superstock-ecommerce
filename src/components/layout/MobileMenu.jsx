import styled from "styled-components";
import { NavLink } from "react-router-dom";
import { Drawer, CloseButton, OverlayHeader } from "@/components/ui/Overlay";
import { Logo } from "./Logo";
import { useCategories } from "@/hooks/useCategories";
import { ROUTES } from "@/constants/routes";
import { useIsLoggedIn } from "@/stores/authStore";

/** Menú lateral en celular y tablet (en escritorio las categorías van en el encabezado). */
export function MobileMenu({ open, onClose }) {
  const categories = useCategories();
  const loggedIn = useIsLoggedIn();
  const links = [
    ...(categories ?? []).map((c) => ({ to: ROUTES.category(c.slug), label: c.longName ?? c.name })),
    { to: ROUTES.offers, label: "Ofertas" },
  ];
  const help = [
    { to: loggedIn ? ROUTES.account : ROUTES.login, label: loggedIn ? "Mi cuenta" : "Iniciar sesión" },
    { to: ROUTES.accountOrders, label: "Mis pedidos" },
    { to: ROUTES.shipping, label: "Envíos y zonas" },
    { to: ROUTES.contact, label: "Contacto y tienda" },
  ];
  return (
    <Drawer open={open} onClose={onClose} label="Menú" side="left" width="20rem">
      <OverlayHeader>
        <Logo />
        <CloseButton onClick={onClose} label="Cerrar menú" />
      </OverlayHeader>
      <List>
        {links.map((l) => <Item key={l.to} to={l.to} onClick={onClose}>{l.label}</Item>)}
      </List>
      <List $muted>
        {help.map((l) => <Item key={l.label} to={l.to} onClick={onClose}>{l.label}</Item>)}
      </List>
    </Drawer>
  );
}

const List = styled.nav`
  display: flex;
  flex-direction: column;
  padding: 0.75rem;
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  font-size: ${({ $muted }) => ($muted ? "0.9375rem" : "1.0625rem")};
  font-weight: ${({ $muted }) => ($muted ? 500 : 600)};
`;
const Item = styled(NavLink)`
  display: flex;
  align-items: center;
  min-height: 3rem;
  padding: 0 0.75rem;
  border-radius: 0.75rem;
  color: ${({ theme }) => theme.colors.ink};
  &.active { background: ${({ theme }) => theme.colors.surface}; }
`;
