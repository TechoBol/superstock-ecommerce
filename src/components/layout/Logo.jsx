import styled from "styled-components";
import { Link } from "react-router-dom";
import { ROUTES } from "@/constants/routes";

/** "SuperStock" (Stock en verde y más liviano). */
export function Logo({ onDark }) {
  return (
    <Brand to={ROUTES.home} $onDark={onDark} aria-label="SuperStock, ir al inicio">
      Super<span>Stock</span>
    </Brand>
  );
}

const Brand = styled(Link)`
  flex-shrink: 0;
  font-size: 1.375rem;
  font-weight: 700;
  letter-spacing: -0.04em;
  color: ${({ theme, $onDark }) => ($onDark ? theme.colors.white : theme.colors.ink)};
  span { font-weight: 500; color: ${({ theme, $onDark }) => ($onDark ? theme.colors.sage : theme.colors.primary)}; }
  &:hover { color: ${({ theme, $onDark }) => ($onDark ? theme.colors.white : theme.colors.ink)}; }
`;
