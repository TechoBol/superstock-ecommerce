import styled, { css } from "styled-components";

const display = css`
  font-weight: 700;
  letter-spacing: ${({ theme }) => theme.font.tracking.display};
  line-height: 1.05;
`;

/** Título de página: "Herramientas." (56px) */
export const PageTitle = styled.h1`
  ${display}
  font-size: ${({ theme }) => theme.font.size["7xl"]};
  ${({ theme }) => theme.media.tablet} { font-size: 2.5rem; }
  ${({ theme }) => theme.media.mobile} { font-size: 2.125rem; }
`;

export const PageSubtitle = styled.p`
  margin-top: 0.625rem;
  font-size: 1.125rem;
  line-height: 1.45;
  color: ${({ theme }) => theme.colors.textSecondary};
  ${({ theme }) => theme.media.mobile} { font-size: 1rem; }
`;

/** Título de sección: "Lo más vendido." (40px) */
export const SectionTitle = styled.h2`
  font-size: ${({ theme }) => theme.font.size["5xl"]};
  font-weight: 700;
  letter-spacing: ${({ theme }) => theme.font.tracking.title};
  line-height: 1.1;
  ${({ theme }) => theme.media.mobile} { font-size: 1.875rem; }
`;

/** Título de tarjeta o bloque (24px) */
export const BlockTitle = styled.h2`
  font-size: ${({ $size = "1.5rem" }) => $size};
  font-weight: 700;
  letter-spacing: ${({ theme }) => theme.font.tracking.tight};
  line-height: 1.2;
`;

/** Texto chico verde sobre los títulos: "Nuevo · Línea Pro 2027" */
export const Eyebrow = styled.p`
  font-size: ${({ theme }) => theme.font.size.md};
  font-weight: 600;
  color: ${({ theme, $onDark }) => ($onDark ? theme.colors.sage : theme.colors.primary)};
`;

export const Text = styled.p`
  font-size: ${({ $size, theme }) => theme.font.size[$size] ?? $size ?? theme.font.size.base};
  line-height: 1.55;
  color: ${({ theme, $muted }) => ($muted ? theme.colors.textSecondary : "inherit")};
  ${({ $weight }) => $weight && css`font-weight: ${$weight};`}
`;

export const Muted = styled.span`
  color: ${({ theme }) => theme.colors.textSecondary};
`;

export const Strong = styled.strong`
  font-weight: 600;
  color: ${({ theme }) => theme.colors.ink};
`;
