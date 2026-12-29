import { useState } from "react";
import styled from "styled-components";
import { Link, NavLink, useLocation, useSearchParams } from "react-router-dom";
import { UserRound, Heart, ShoppingBag, Menu, Moon, Sun } from "lucide-react";
import { Logo } from "./Logo";
import { SearchBox } from "./SearchBox";
import { MobileMenu } from "./MobileMenu";
import { IconButton } from "@/components/ui/Button";
import { useCartStore } from "@/stores/cartStore";
import { useScratchStore } from "@/stores/scratchStore";
import { useFavoritesStore } from "@/stores/favoritesStore";
import { useAuthStore, useIsLoggedIn } from "@/stores/authStore";
import { UserAvatar } from "@/components/account/UserAvatar";
import { useCategories } from "@/hooks/useCategories";
import { ROUTES } from "@/constants/routes";
import { originFromEvent, useThemeStore } from "@/stores/themeStore";

/** Encabezado fijo de la tienda: logo, categorías, buscador, cuenta, favoritos y carrito. */
export function Header() {
  const categories = useCategories();
  const units = useCartStore((s) => s.units());
  // Raspa y gana visto pero sin raspar: punto en el carrito
  const scratchPending = useScratchStore((s) => s.status === "pending");
  const favorites = useFavoritesStore((s) => s.items.length);
  const loggedIn = useIsLoggedIn();
  const user = useAuthStore((s) => s.user);
  const [menuOpen, setMenuOpen] = useState(false);
  const [params] = useSearchParams();
  const { pathname } = useLocation();
  const dark = useThemeStore((s) => s.mode === "dark");
  const toggleTheme = useThemeStore((s) => s.toggle);

  return (
    <Bar>
      <Inner>
        <MenuButton aria-label="Abrir menú" onClick={() => setMenuOpen(true)}>
          <Menu size={22} aria-hidden="true" />
        </MenuButton>
        <Logo />
        <Nav aria-label="Principal">
          <NavCategories>
            {(categories ?? []).slice(0, 6).map((c) => (
              <NavItem key={c.slug} to={ROUTES.category(c.slug)}>{c.name}</NavItem>
            ))}
          </NavCategories>
          <NavItem to={ROUTES.offers} $accent>Ofertas</NavItem>
        </Nav>
        <SearchBox key={pathname === "/buscar" ? params.get("q") : "search"} initial={pathname === "/buscar" ? params.get("q") ?? "" : ""} />
        <Actions>
          {/* El halo del cambio de modo sale desde este botón */}
          <IconButton
            type="button"
            onClick={(e) => toggleTheme(originFromEvent(e))}
            aria-label={dark ? "Cambiar a modo claro" : "Cambiar a modo oscuro"}
            title={dark ? "Modo claro" : "Modo oscuro"}
          >
            {dark ? <Sun size={20} strokeWidth={1.7} aria-hidden="true" /> : <Moon size={20} strokeWidth={1.7} aria-hidden="true" />}
          </IconButton>
          <IconButton as={Link} to={loggedIn ? ROUTES.account : ROUTES.login} aria-label={loggedIn ? "Mi cuenta (sesión iniciada)" : "Mi cuenta"}>
            {loggedIn && user?.avatar ? <UserAvatar user={user} size={1.625} /> : <UserRound size={20} strokeWidth={1.7} aria-hidden="true" />}
            {loggedIn && !user?.avatar && <Dot aria-hidden="true" />}
          </IconButton>
          <IconButton as={Link} to={ROUTES.favorites} aria-label={favorites ? `Favoritos, ${favorites} productos` : "Favoritos"}>
            <FavHeart size={20} strokeWidth={1.7} fill={favorites ? "currentColor" : "none"} $on={favorites > 0} aria-hidden="true" />
            {favorites > 0 && <Count aria-hidden="true">{favorites > 99 ? "99+" : favorites}</Count>}
          </IconButton>
          <IconButton as={Link} to={ROUTES.cart} aria-label={`Carrito, ${units} productos${scratchPending ? ". Tienes un cupón sin reclamar" : ""}`}>
            <ShoppingBag size={20} strokeWidth={1.7} aria-hidden="true" />
            {units > 0 && <Count aria-hidden="true">{units > 99 ? "99+" : units}</Count>}
            {scratchPending && <PrizeDot aria-hidden="true" title="Tienes un cupón sin reclamar" />}
          </IconButton>
        </Actions>
      </Inner>
      <MobileMenu open={menuOpen} onClose={() => setMenuOpen(false)} />
    </Bar>
  );
}

const Bar = styled.header`
  position: sticky;
  top: 0;
  z-index: 20;
  background: ${({ theme }) => theme.colors.headerGlass};
  backdrop-filter: saturate(180%) blur(20px);
  border-bottom: 1px solid ${({ theme }) => theme.colors.borderSoft};
`;
const Inner = styled.div`
  max-width: ${({ theme }) => theme.layout.maxWidth};
  margin: 0 auto;
  padding: 0.875rem ${({ theme }) => theme.layout.gutter};
  display: flex;
  align-items: center;
  gap: 1rem;
  ${({ theme }) => theme.media.tablet} { flex-wrap: wrap; gap: 0.625rem 0.5rem; padding: 0.625rem 1rem; }
`;
/* Una sola fila: "Ofertas" siempre visible al final. Si las categorías no
   entran, las que sobran bajan a una segunda línea que queda oculta (se
   esconden enteras, nunca cortadas). Siguen todas en el menú móvil. */
const NAV_ROW = "2.5rem";
const Nav = styled.nav`
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 1rem;
  font-size: 0.875rem;
  white-space: nowrap;
  ${({ theme }) => theme.media.tablet} { display: none; }
`;
const NavCategories = styled.div`
  flex: 0 1 auto;
  min-width: 0;
  height: ${NAV_ROW};
  overflow: hidden;
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  column-gap: 1rem;
  /* margen para que el anillo de foco no quede recortado */
  padding: 0 0.25rem;
`;
const NavItem = styled(NavLink)`
  flex-shrink: 0;
  height: ${NAV_ROW};
  display: inline-flex;
  align-items: center;
  color: ${({ theme, $accent }) => ($accent ? theme.colors.primary : theme.colors.ink)};
  font-weight: ${({ $accent }) => ($accent ? 600 : 400)};
  text-underline-offset: 0.625rem;
  &.active {
    font-weight: 600;
    text-decoration: underline;
    text-decoration-color: ${({ theme }) => theme.colors.primary};
    text-decoration-thickness: 2px;
  }
`;
const MenuButton = styled(IconButton)`
  display: none;
  margin-left: -0.5rem;
  ${({ theme }) => theme.media.tablet} { display: grid; }
`;
const Actions = styled.div`
  display: flex;
  align-items: center;
  gap: 0.125rem;
  flex-shrink: 0;
  ${({ theme }) => theme.media.tablet} { margin-left: auto; }
`;
const FavHeart = styled(Heart)`
  color: ${({ theme, $on }) => ($on ? theme.colors.favorite : "currentColor")};
`;
const Count = styled.span`
  position: absolute;
  top: 0.375rem;
  right: 0.3125rem;
  min-width: 1.0625rem;
  height: 1.0625rem;
  padding: 0 0.25rem;
  display: grid;
  place-items: center;
  border-radius: ${({ theme }) => theme.radii.pill};
  background: ${({ theme }) => theme.colors.primaryBg};
  color: ${({ theme }) => theme.colors.onPrimary};
  font-size: 0.625rem;
  font-weight: 700;
`;
const Dot = styled.span`
  position: absolute;
  top: 0.625rem;
  right: 0.625rem;
  width: 0.5rem;
  height: 0.5rem;
  border-radius: 50%;
  border: 2px solid ${({ theme }) => theme.colors.bg};
  background: ${({ theme }) => theme.colors.primaryBg};
`;

const PrizeDot = styled.span`
  position: absolute;
  bottom: 0.375rem;
  right: 0.375rem;
  width: 0.625rem;
  height: 0.625rem;
  border-radius: 50%;
  background: ${({ theme }) => theme.scratch.pulse};
  border: 2px solid ${({ theme }) => theme.colors.bg};
`;
