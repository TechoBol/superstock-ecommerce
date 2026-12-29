import styled, { css } from "styled-components";

/** Ancho máximo de la tienda (1200px) con márgenes laterales. */
export const Container = styled.div`
  width: 100%;
  max-width: ${({ theme }) => theme.layout.maxWidth};
  margin: 0 auto;
  padding: 0 ${({ theme }) => theme.layout.gutter};
  ${({ theme }) => theme.media.mobile} { padding: 0 1rem; }
`;

/** Contenido principal de una página de la tienda. */
export const Main = styled(Container).attrs({ as: "main" })`
  padding-top: 2rem;
  ${({ $narrow }) => $narrow && css`max-width: 47.5rem;`}
`;

/** Bloque del inicio: separa secciones 96px. */
export const Section = styled(Container).attrs({ as: "section" })`
  padding-top: ${({ $tight, theme }) => ($tight ? "2.5rem" : theme.layout.section)};
  ${({ theme }) => theme.media.mobile} { padding-top: ${({ $tight }) => ($tight ? "1.5rem" : "4rem")}; }
`;

/**
 * Franja a todo el ancho (estilo vitrina). $tone: "plain" (fondo de la página)
 * o "alt" (gris muy suave). El contenido va dentro de un Container.
 * data-band permite que el pie de página se pegue a la última franja.
 */
export const Band = styled.section.attrs({ "data-band": "" })`
  width: 100%;
  padding: 5.5rem 0;
  background: ${({ $tone, theme }) => ($tone === "alt" ? theme.colors.surfaceAlt : theme.colors.bg)};
  ${({ theme }) => theme.media.tablet} { padding: 4.5rem 0; }
  ${({ theme }) => theme.media.mobile} { padding: 3.5rem 0; }
`;

/** Dos columnas: contenido + panel lateral (carrito, checkout, pedido). */
export const SplitLayout = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 2.5rem;
  align-items: flex-start;
  margin-top: 2rem;
  > :first-child { flex: 999 1 37.5rem; min-width: 0; }
  > :last-child { flex: 1 1 21.25rem; min-width: 0; }
`;

export const Stack = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ $gap = "1rem" }) => $gap};
`;

export const Row = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: ${({ $align = "center" }) => $align};
  justify-content: ${({ $justify = "flex-start" }) => $justify};
  gap: ${({ $gap = "0.75rem" }) => $gap};
`;

/** Rejilla que se adapta sola: minmax(min, 1fr). */
export const AutoGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(${({ $fill }) => ($fill ? "auto-fill" : "auto-fit")}, minmax(min(${({ $min = "15rem" }) => $min}, 100%), 1fr));
  gap: ${({ $gap = "1.25rem" }) => $gap};
`;

/** Panel gris claro (resumen del carrito, tarjetas de cuenta). */
export const Panel = styled.div`
  padding: ${({ $pad = "1.75rem" }) => $pad};
  border-radius: ${({ theme }) => theme.radii["2xl"]};
  background: ${({ theme, $white }) => ($white ? theme.colors.bg : theme.colors.surfaceAlt)};
  ${({ $white, theme }) => $white && css`border: 1px solid ${theme.colors.border};`}
  ${({ theme }) => theme.media.mobile} { padding: 1.25rem; }
`;

export const StickyAside = styled(Panel).attrs({ as: "aside" })`
  position: sticky;
  top: 6rem;
`;

export const Divider = styled.hr`
  border: 0;
  border-top: 1px solid ${({ theme }) => theme.colors.border};
  margin: ${({ $space = "1.25rem" }) => $space} 0;
`;
