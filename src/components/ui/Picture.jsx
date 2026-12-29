import styled from "styled-components";

/**
 * Foto de producto o banner. Si no hay URL muestra el marcador de los diseños
 * ("Foto taladro") sobre fondo verde claro, así la maqueta funciona sin imágenes.
 */
/**
 * fit "cover" (por defecto): la foto llena el marco (banners, marcas).
 * fit "contain": el producto se ve entero, con aire alrededor y el fondo blanco
 * de la foto fundido con el marco (estilo vitrina).
 */
export function Picture({ src, alt = "", label, ratio = "1 / 1", radius = "xl", tone = "surface", fit = "cover", className, children }) {
  return (
    <Frame $ratio={ratio} $radius={radius} $tone={tone} $fit={fit} className={className}>
      {src ? <img src={src} alt={alt} loading="lazy" /> : <Placeholder aria-hidden={!alt}>{label ?? alt}</Placeholder>}
      {children}
    </Frame>
  );
}

const TONES = {
  surface: ({ theme }) => [theme.colors.surface, theme.colors.textSecondary],
  dark: ({ theme }) => [theme.colors.primary, theme.colors.onDark],
  ink: ({ theme }) => [theme.colors.ink, theme.colors.onDark],
  sage: ({ theme }) => [theme.colors.sage, theme.colors.ink],
  muted: ({ theme }) => [theme.colors.surfaceAlt, theme.colors.textSecondary],
};

const Frame = styled.div`
  position: relative;
  width: 100%;
  aspect-ratio: ${({ $ratio }) => $ratio};
  overflow: hidden;
  border-radius: ${({ theme, $radius }) => theme.radii[$radius] ?? $radius};
  background: ${(p) => TONES[p.$tone](p)[0]};
  color: ${(p) => TONES[p.$tone](p)[1]};
  img { width: 100%; height: 100%; object-fit: cover; }
  ${({ $fit, theme }) =>
    $fit === "contain" &&
    `img {
      object-fit: contain;
      padding: ${theme.photo.pad};
      mix-blend-mode: ${theme.photo.blend};
    }`}
`;

const Placeholder = styled.span`
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  padding: 0.5rem;
  text-align: center;
  font-size: 0.875rem;
  line-height: 1.35;
`;
