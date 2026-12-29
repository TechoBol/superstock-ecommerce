import { useEffect, useRef } from "react";
import styled from "styled-components";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { LayoutGrid, Package, Heart, MapPin, FileText, User, Shield, Bell, LogOut } from "lucide-react";
import { Main } from "@/components/ui/Layout";
import { Breadcrumbs } from "@/components/ui/Navigation";
import { VerifyEmailNotice } from "@/components/account/VerifyEmailNotice";
import { UserAvatar } from "@/components/account/UserAvatar";
import { useAuthStore } from "@/stores/authStore";
import { signOut } from "@/services/authService";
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
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const current = NAV.find((n) => n.to === pathname && n.to !== ROUTES.account);
  const sinceDate = new Date(user.customerSince ?? user.createdAt);
  const since = Number.isNaN(sinceDate.getTime()) ? null : sinceDate.toLocaleDateString("es-BO", { month: "long", year: "numeric" });
  const nav = useRef(null);
  const logout = () => {
    signOut();
    navigate(ROUTES.home);
  };

  // Celular: las pestañas se deslizan; la activa queda a la vista
  useEffect(() => {
    const el = nav.current?.querySelector("a.active");
    if (el && nav.current.scrollWidth > nav.current.clientWidth) el.scrollIntoView({ block: "nearest", inline: "center" });
  }, [pathname]);

  const crumbs = [{ label: "Inicio", to: ROUTES.home }, current ? { label: "Mi cuenta", to: ROUTES.account } : { label: "Mi cuenta" }];
  if (current) crumbs.push({ label: current.label });

  return (
    <Main>
      <Breadcrumbs items={crumbs} />
      <Grid>
        <Side>
          <Profile>
            <UserAvatar user={user} />
            <div>
              <b>{user.firstName} {user.lastName}</b>
              {since && <span>Cliente desde {since}</span>}
            </div>
          </Profile>
          <Nav ref={nav} aria-label="Mi cuenta">
            {NAV.map(({ to, label, icon: Icon, end }) => (
              <NavLink key={to} to={to} end={end}>
                <Icon size={18} aria-hidden="true" />{label}
              </NavLink>
            ))}
          </Nav>
          <Logout type="button" onClick={logout}>
            <LogOut size={18} aria-hidden="true" />Cerrar sesión
          </Logout>
        </Side>
        <Content>
          {!user.emailVerified && <VerifyEmailNotice email={user.email} />}
          <Outlet />
          {/* En celular el menú de la cuenta va arriba en pestañas: "Cerrar sesión" va al final */}
          <MobileLogout type="button" onClick={logout}>
            <LogOut size={18} aria-hidden="true" />Cerrar sesión
          </MobileLogout>
        </Content>
      </Grid>
    </Main>
  );
}

const Grid = styled.div`
  display: grid; grid-template-columns: 16.25rem minmax(0, 1fr); gap: 3rem; align-items: start;
  margin-top: 1.75rem;
  ${({ theme }) => theme.media.tablet} { grid-template-columns: minmax(0, 1fr); gap: 1.5rem; margin-top: 1.25rem; }
`;
const Side = styled.aside`
  position: sticky; top: 6rem; min-width: 0;
  ${({ theme }) => theme.media.tablet} { position: static; }
`;
const Profile = styled.div`
  display: flex; align-items: center; gap: 0.875rem;
  > div { min-width: 0; }
  > div b { display: block; font-size: 1rem; font-weight: 600; overflow-wrap: anywhere; }
  > div span { display: block; font-size: 0.8125rem; color: ${({ theme }) => theme.colors.textSecondary}; }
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
    flex-direction: row; overflow-x: auto; gap: 0.375rem; margin-top: 1.25rem;
    margin-inline: calc(-1 * var(--gutter, 1rem)); padding: 0 var(--gutter, 1rem) 0.25rem; /* desliza de borde a borde */
    scroll-padding-inline: var(--gutter, 1rem);
    scrollbar-width: none; &::-webkit-scrollbar { display: none; }
    a { flex-shrink: 0; white-space: nowrap; min-height: 2.5rem; border: 1px solid ${({ theme }) => theme.colors.border}; border-radius: ${({ theme }) => theme.radii.pill}; }
    a.active { border-color: ${({ theme }) => theme.colors.primary}; }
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
const MobileLogout = styled(Logout)`
  display: none;
  ${({ theme }) => theme.media.tablet} { display: flex; justify-content: center; margin-top: 2.5rem; border-top: 0; }
`;
