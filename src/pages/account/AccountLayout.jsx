import styled from "styled-components";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { LayoutGrid, Package, Heart, MapPin, FileText, User, Shield, Bell, LogOut } from "lucide-react";
import { Main } from "@/components/ui/Layout";
import { Breadcrumbs } from "@/components/ui/Navigation";
import { useAuthStore } from "@/stores/authStore";
import { ROUTES } from "@/constants/routes";

const NAV = [
  { to: ROUTES.account, label: "Resumen", icon: LayoutGrid, end: true },
  { to: ROUTES.accountOrders, label: "Mis pedidos", icon: Package },
  { to: ROUTES.favorites, label: "Favoritos", icon: Heart },
  { to: ROUTES.accountAddresses, label: "Direcciones", icon: MapPin },
  { to: ROUTES.accountBilling, label: "Datos de facturación", icon: FileText },
  { to: ROUTES.accountProfile, label: "Datos personales", icon: User },
  { to: ROUTES.accountSecurity, label: "Seguridad", icon: Shield },
  { to: ROUTES.accountNotifications, label: "Notificaciones", icon: Bell },
];

export default function AccountLayout() {
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const current = NAV.find((n) => n.to === pathname && n.to !== ROUTES.account);
  const initials = `${user.firstName?.[0] ?? ""}${user.lastName?.[0] ?? ""}`.toUpperCase();
  const since = new Date(user.customerSince).toLocaleDateString("es-BO", { month: "long", year: "numeric" });

  const crumbs = [{ label: "Inicio", to: ROUTES.home }, current ? { label: "Mi cuenta", to: ROUTES.account } : { label: "Mi cuenta" }];
  if (current) crumbs.push({ label: current.label });

  return (
    <Main>
      <Breadcrumbs items={crumbs} />
      <Grid>
        <Side>
          <Profile>
            <Avatar aria-hidden="true">{initials}</Avatar>
            <div>
              <b>{user.firstName} {user.lastName}</b>
              <span>Cliente desde {since}</span>
            </div>
          </Profile>
          <Nav aria-label="Mi cuenta">
            {NAV.map(({ to, label, icon: Icon, end }) => (
              <NavLink key={to} to={to} end={end}>
                <Icon size={18} aria-hidden="true" />{label}
              </NavLink>
            ))}
          </Nav>
          <Logout type="button" onClick={() => { logout(); navigate(ROUTES.home); }}>
            <LogOut size={18} aria-hidden="true" />Cerrar sesión
          </Logout>
        </Side>
        <Content><Outlet /></Content>
      </Grid>
    </Main>
  );
}

const Grid = styled.div`
  display: grid; grid-template-columns: 16.25rem minmax(0, 1fr); gap: 3rem; align-items: start;
  margin-top: 1.75rem;
  ${({ theme }) => theme.media.tablet} { grid-template-columns: 1fr; gap: 1.5rem; }
`;
const Side = styled.aside`
  position: sticky; top: 6rem;
  ${({ theme }) => theme.media.tablet} { position: static; }
`;
const Profile = styled.div`
  display: flex; align-items: center; gap: 0.875rem;
  b { display: block; font-size: 1rem; font-weight: 600; }
  span { display: block; font-size: 0.8125rem; color: ${({ theme }) => theme.colors.textSecondary}; }
`;
const Avatar = styled.div`
  flex-shrink: 0; width: 3.25rem; height: 3.25rem;
  display: grid; place-items: center; border-radius: 50%;
  background: ${({ theme }) => theme.colors.ink}; color: ${({ theme }) => theme.colors.white};
  font-size: 1.0625rem; font-weight: 700;
`;
const Nav = styled.nav`
  display: flex; flex-direction: column; gap: 0.125rem; margin-top: 1.5rem;
  a {
    display: flex; align-items: center; gap: 0.75rem;
    min-height: 2.75rem; padding: 0 0.875rem; border-radius: ${({ theme }) => theme.radii.sm};
    font-size: 0.9375rem; font-weight: 500; color: ${({ theme }) => theme.colors.ink};
    svg { color: ${({ theme }) => theme.colors.primary}; }
    &:hover { background: ${({ theme }) => theme.colors.surfaceAlt}; }
    &.active { background: ${({ theme }) => theme.colors.surface}; font-weight: 600; }
  }
  ${({ theme }) => theme.media.tablet} {
    flex-direction: row; overflow-x: auto; gap: 0.375rem; padding-bottom: 0.25rem;
    a { flex-shrink: 0; white-space: nowrap; border: 1px solid ${({ theme }) => theme.colors.border}; border-radius: ${({ theme }) => theme.radii.pill}; }
  }
`;
const Logout = styled.button`
  display: flex; align-items: center; gap: 0.75rem;
  width: 100%; min-height: 2.75rem; margin-top: 1rem; padding: 0 0.875rem;
  border: 0; border-top: 1px solid ${({ theme }) => theme.colors.border}; background: none;
  font-size: 0.9375rem; color: ${({ theme }) => theme.colors.textSecondary}; text-align: left;
  ${({ theme }) => theme.media.tablet} { display: none; }
`;
const Content = styled.div`min-width: 0;`;
