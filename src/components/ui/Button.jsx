import styled, { css } from "styled-components";
import { Link } from "react-router-dom";
import { Loader2 } from "lucide-react";

/**
 * Botón de la tienda (píldora). variant:
 *  primary  verde sólido · outline  borde verde · soft  fondo claro
 *  light    claro sobre fondo oscuro · ghost  solo texto · danger
 * size: sm (40) · md (44) · lg (48) · xl (52)
 */
const SIZES = {
  sm: css`height: 2.5rem; padding: 0 1.125rem; font-size: 0.875rem;`,
  md: css`height: 2.75rem; padding: 0 1.375rem; font-size: 0.9375rem;`,
  lg: css`height: 3rem; padding: 0 1.625rem; font-size: 1rem;`,
  xl: css`height: 3.25rem; padding: 0 1.75rem; font-size: 1rem;`,
};

const VARIANTS = {
  primary: css`
    background: ${({ theme }) => theme.colors.primaryBg};
    color: ${({ theme }) => theme.colors.onPrimary};
    &:hover:not(:disabled) { background: ${({ theme }) => theme.colors.primaryBgHover}; color: ${({ theme }) => theme.colors.onPrimary}; }
  `,
  outline: css`
    background: ${({ theme }) => theme.colors.bg};
    color: ${({ theme }) => theme.colors.primary};
    border-color: ${({ theme }) => theme.colors.primary};
    &:hover:not(:disabled) { background: ${({ theme }) => theme.colors.surface}; color: ${({ theme }) => theme.colors.primary}; }
  `,
  soft: css`
    background: ${({ theme }) => theme.colors.surface};
    color: ${({ theme }) => theme.colors.ink};
    &:hover:not(:disabled) { background: ${({ theme }) => theme.colors.border}; color: ${({ theme }) => theme.colors.ink}; }
  `,
  light: css`
    background: ${({ theme }) => theme.colors.surface};
    color: ${({ theme }) => theme.colors.ink};
    &:hover:not(:disabled) { background: ${({ theme }) => theme.colors.bg}; color: ${({ theme }) => theme.colors.ink}; }
  `,
  ghost: css`
    background: transparent;
    color: ${({ theme, $onDark }) => ($onDark ? theme.colors.onDarkStrong : theme.colors.primary)};
    padding-left: 0.75rem;
    padding-right: 0.75rem;
    &:hover:not(:disabled) { color: ${({ theme, $onDark }) => ($onDark ? theme.colors.onPrimary : theme.colors.ink)}; }
  `,
  danger: css`
    background: ${({ theme }) => theme.colors.bg};
    color: ${({ theme }) => theme.colors.danger};
    border-color: ${({ theme }) => theme.colors.danger};
    &:hover:not(:disabled) { background: ${({ theme }) => theme.colors.dangerBg}; color: ${({ theme }) => theme.colors.danger}; }
  `,
};

const base = css`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  border: 1px solid transparent;
  border-radius: ${({ theme }) => theme.radii.pill};
  font-weight: 600;
  white-space: nowrap;
  text-decoration: none;
  transition: background-color 0.15s ease, color 0.15s ease, border-color 0.15s ease;
  ${({ $size = "md" }) => SIZES[$size]}
  ${({ $variant = "primary" }) => VARIANTS[$variant]}
  ${({ $block }) => $block && css`width: 100%;`}
  ${({ $grow }) => $grow && css`flex: ${$grow};`}
  svg { flex-shrink: 0; }
  &:disabled { opacity: 0.55; }
`;

const StyledButton = styled.button`${base}`;
const StyledLink = styled(Link)`${base}`;
const StyledA = styled.a`${base}`;

const Spin = styled(Loader2)`
  animation: spin 0.8s linear infinite;
  @keyframes spin { to { transform: rotate(360deg); } }
`;

/**
 * <Button>…</Button> · <Button to="/carrito"> (Link) · <Button href="https://…"> (externo)
 * Props: variant, size, block, grow, loading, onDark
 */
export function Button({ variant, size, block, grow, loading, onDark, to, href, children, type = "button", disabled, ...rest }) {
  const style = { $variant: variant, $size: size, $block: block, $grow: grow, $onDark: onDark };
  const content = (
    <>
      {loading && <Spin size={18} aria-hidden="true" />}
      {children}
    </>
  );
  if (to) return <StyledLink to={to} {...style} {...rest}>{content}</StyledLink>;
  if (href) return <StyledA href={href} target="_blank" rel="noreferrer" {...style} {...rest}>{content}</StyledA>;
  return (
    <StyledButton type={type} disabled={disabled || loading} aria-busy={loading || undefined} {...style} {...rest}>
      {content}
    </StyledButton>
  );
}

/** Botón redondo de 44px para íconos (cuenta, favoritos, quitar). */
export const IconButton = styled.button.attrs(({ type = "button" }) => ({ type }))`
  position: relative;
  flex-shrink: 0;
  width: ${({ $size = "2.75rem" }) => $size};
  height: ${({ $size = "2.75rem" }) => $size};
  display: grid;
  place-items: center;
  border: ${({ $bordered, theme }) => ($bordered ? `1px solid ${theme.colors.sage}` : "0")};
  border-radius: ${({ theme }) => theme.radii.pill};
  background: ${({ $bordered, theme }) => ($bordered ? theme.colors.bg : "transparent")};
  color: ${({ theme }) => theme.colors.ink};
  transition: background-color 0.15s ease;
  &:hover { background: ${({ theme }) => theme.colors.surface}; color: ${({ theme }) => theme.colors.ink}; }
`;

/** Enlace de texto con flecha: "Ver todo ›" */
export const TextLink = styled(Link)`
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  min-height: 2.75rem;
  font-size: ${({ $size = "1rem" }) => $size};
  font-weight: 600;
  color: ${({ theme, $onDark }) => ($onDark ? theme.colors.onDarkStrong : theme.colors.primary)};
`;

export const LinkButton = styled.button.attrs({ type: "button" })`
  padding: 0;
  border: 0;
  background: none;
  font-size: inherit;
  font-weight: 600;
  color: ${({ theme, $danger }) => ($danger ? theme.colors.danger : theme.colors.primary)};
  &:hover { color: ${({ theme }) => theme.colors.ink}; text-decoration: underline; }
`;
