import styled from "styled-components";
import { Link } from "react-router-dom";
import { ROUTES } from "@/constants/routes";
import mark from "@/assets/rhinocons-mark.png";

export const BRAND_NAME = "Rhinocons";

/** Logo de la tienda: edificios de Rhinocons + nombre. */
export function Logo({ onDark }) {
  return (
    <Brand to={ROUTES.home} $onDark={onDark} aria-label={`${BRAND_NAME}, ir al inicio`}>
      <img src={mark} alt="" width="34" height="28" />
      <span>{BRAND_NAME}</span>
    </Brand>
  );
}

const Brand = styled(Link)`
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 1.375rem;
  font-weight: 700;
  letter-spacing: -0.03em;
  line-height: 1;
  color: ${({ theme, $onDark }) => ($onDark ? theme.colors.onPrimary : theme.brand.text)};
  img {
    width: auto;
    height: 1.75rem;
    display: block;
    filter: ${({ theme, $onDark }) => ($onDark ? theme.brand.markFilterOnDark : theme.brand.markFilter)};
  }
  &:hover { color: ${({ theme, $onDark }) => ($onDark ? theme.colors.onPrimary : theme.brand.text)}; }
`;
