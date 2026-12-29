import { useState } from "react";
import styled, { css, keyframes } from "styled-components";
import { Heart } from "lucide-react";
import { useFavoritesStore, useIsFavorite } from "@/stores/favoritesStore";
import { notify } from "@/stores/uiStore";

/**
 * Corazón de favoritos. variant "floating" (sobre la foto) o "bordered" (52px en el detalle).
 * Sin sesión también funciona: se guarda en este navegador.
 */
export function FavoriteButton({ product, variant = "floating" }) {
  const active = useIsFavorite(product.slug);
  const toggle = useFavoritesStore((s) => s.toggle);
  const [taps, setTaps] = useState(0); // el latido solo al tocar, no al cargar la página
  const { name } = product;

  const onClick = (e) => {
    e.preventDefault();
    toggle(product);
    setTaps((n) => n + 1);
    notify(active ? "Quitado de favoritos" : "Guardado en favoritos");
  };

  const label = active ? `Quitar ${name} de favoritos` : `Agregar ${name} a favoritos`;
  const icon = <Pop key={taps} $animate={taps > 0}><Heart size={variant === "floating" ? 16 : 20} strokeWidth={1.8} fill={active ? "currentColor" : "none"} aria-hidden="true" /></Pop>;

  if (variant === "bordered") {
    return <Bordered type="button" aria-label={label} aria-pressed={active} $active={active} onClick={onClick}>{icon}</Bordered>;
  }
  return (
    <Floating type="button" aria-label={label} aria-pressed={active} $active={active} onClick={onClick}>
      <span>{icon}</span>
    </Floating>
  );
}

const Floating = styled.button`
  position: absolute;
  top: 0.5rem;
  right: 0.5rem;
  width: 2.75rem;
  height: 2.75rem;
  display: grid;
  place-items: center;
  border: 0;
  background: transparent;
  color: ${({ theme, $active }) => ($active ? theme.colors.favorite : theme.colors.ink)};
  span {
    width: 2.125rem; height: 2.125rem;
    display: grid; place-items: center;
    border-radius: 50%;
    background: ${({ theme }) => theme.colors.bg};
    transition: transform 0.15s ease;
  }
  &:hover span { transform: scale(1.08); }
`;

const Bordered = styled.button`
  flex-shrink: 0;
  width: 3.25rem;
  height: 3.25rem;
  display: grid;
  place-items: center;
  border: 1px solid ${({ theme }) => theme.colors.sage};
  border-radius: 50%;
  background: ${({ theme }) => theme.colors.bg};
  color: ${({ theme, $active }) => ($active ? theme.colors.favorite : theme.colors.ink)};
  &:hover { border-color: ${({ theme }) => theme.colors.primary}; }
`;

// pequeño "latido" al guardar/quitar, para que se note el cambio
const pop = keyframes`
  0% { transform: scale(0.7); }
  60% { transform: scale(1.18); }
  100% { transform: scale(1); }
`;
const Pop = styled.i`
  display: grid;
  font-style: normal;
  ${({ $animate }) => $animate && css`animation: ${pop} 0.25s ease;`}
  @media (prefers-reduced-motion: reduce) { animation: none; }
`;
