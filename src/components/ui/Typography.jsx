import styled, { css } from "styled-components";

/*
 * Escala de títulos única de la tienda. Usar estos estilos (o los componentes
 * de abajo) en vez de tamaños sueltos, así todas las páginas se sienten iguales.
 *   typeDisplay     56 / 44 / 34  portada, banners, 404, mantenimiento
 *   typeTitle       44 / 38 / 32  título de una página (producto, búsqueda, cuenta, pago)
 *   typeSection     40 / 34 / 30  título de sección ("Lo más vendido.")
 *   typeSubsection  28 / 26 / 24  bloque dentro de una página ("Especificaciones")
 */
export const typeDisplay = css`
  font-size: 3.5rem;
  font-weight: 700;
  line-height: 1.05;
  letter-spacing: ${({ theme }) => theme.font.tracking.display};
  ${({ theme }) => theme.media.tablet} { font-size: 2.75rem; }
  ${({ theme }) => theme.media.mobile} { font-size: 2.125rem; }
`;
export const typeTitle = css`
  font-size: 2.75rem;
  font-weight: 700;
  line-height: 1.08;
  letter-spacing: ${({ theme }) => theme.font.tracking.title};
  ${({ theme }) => theme.media.tablet} { font-size: 2.375rem; }
  ${({ theme }) => theme.media.mobile} { font-size: 2rem; }
`;
export const typeSection = css`
  font-size: 2.5rem;
  font-weight: 700;
  line-height: 1.1;
  letter-spacing: ${({ theme }) => theme.font.tracking.title};
  ${({ theme }) => theme.media.tablet} { font-size: 2.125rem; }
  ${({ theme }) => theme.media.mobile} { font-size: 1.875rem; }
`;
export const typeSubsection = css`
  font-size: 1.75rem;
  font-weight: 700;
  line-height: 1.15;
  letter-spacing: ${({ theme }) => theme.font.tracking.tight};
  ${({ theme }) => theme.media.tablet} { font-size: 1.625rem; }
  ${({ theme }) => theme.media.mobile} { font-size: 1.5rem; }
`;

/** Título de página: "Herramientas." (56px) */
export const PageTitle = styled.h1`
  ${typeDisplay}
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
  ${typeSection}
  ${({ $center }) => $center && css`text-align: center;`}
`;

/** Frase corta bajo un título de sección centrado (estilo vitrina). */
export const SectionLead = styled.p`
  max-width: 40rem;
  margin: 0.75rem auto 0;
  text-align: center;
  font-size: 1.1875rem;
  line-height: 1.45;
  color: ${({ theme }) => theme.colors.textSecondary};
  ${({ theme }) => theme.media.mobile} { font-size: 1.0625rem; }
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
