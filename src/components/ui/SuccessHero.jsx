import styled, { css, keyframes } from "styled-components";

/**
 * Encabezado de los momentos felices (pago confirmado, pedido entregado…):
 * un check que se dibuja solo dentro de un círculo verde, con el halo de luz
 * girando detrás, y el título que aparece después.
 *
 * badgeRef: para que la celebración (halo + confeti) salga desde el check.
 * size: "lg" (página completa) o "md" (dentro de una tarjeta).
 */
export function SuccessHero({ title, subtitle, children, badgeRef, size = "lg", as }) {
  return (
    <Hero as={as} $size={size}>
      <Badge ref={badgeRef} $size={size} aria-hidden="true">
        <Glow />
        <Circle>
          <svg viewBox="0 0 52 52">
            <path d="M14.5 27.5 L23 35.5 L38.5 18.5" />
          </svg>
        </Circle>
      </Badge>
      {title && <Title $size={size}>{title}</Title>}
      {subtitle && <Subtitle>{subtitle}</Subtitle>}
      {children}
    </Hero>
  );
}

const pop = keyframes`
  0% { transform: scale(0.4); opacity: 0; }
  55% { transform: scale(1.12); opacity: 1; }
  75% { transform: scale(0.96); }
  100% { transform: scale(1); }
`;
const draw = keyframes`to { stroke-dashoffset: 0; }`;
const spin = keyframes`to { transform: rotate(360deg); }`;
const breathe = keyframes`
  0%, 100% { opacity: 0.75; scale: 1; }
  50% { opacity: 1; scale: 1.08; }
`;
const rise = keyframes`
  from { opacity: 0; transform: translateY(0.75rem); }
  to { opacity: 1; transform: none; }
`;

const Hero = styled.div`
  display: flex; flex-direction: column; align-items: center; text-align: center;
  gap: ${({ $size }) => ($size === "lg" ? "0.875rem" : "0.625rem")};
  > :not(:first-child) { animation: ${rise} 0.5s 0.45s cubic-bezier(0.2, 0.8, 0.2, 1) both; }
  @media (prefers-reduced-motion: reduce) { > * { animation: none !important; } }
`;

const Badge = styled.div`
  position: relative;
  width: ${({ $size }) => ($size === "lg" ? "6rem" : "4.5rem")};
  height: ${({ $size }) => ($size === "lg" ? "6rem" : "4.5rem")};
  margin: ${({ $size }) => ($size === "lg" ? "1.5rem" : "1rem")} 0 0.5rem;
`;

const Glow = styled.span`
  position: absolute; inset: -32%;
  border-radius: 50%;
  background: ${({ theme }) => css`conic-gradient(from 0deg, ${theme.celebrate.glowEdge}, ${theme.celebrate.glowMid}, ${theme.celebrate.glowCore}, ${theme.celebrate.glowEdge})`};
  filter: blur(18px);
  animation: ${spin} 6s linear infinite, ${breathe} 3s ease-in-out infinite;
  @media (prefers-reduced-motion: reduce) { animation: none; }
`;

const Circle = styled.span`
  position: relative;
  display: grid; place-items: center;
  width: 100%; height: 100%;
  border-radius: 50%;
  background: ${({ theme }) => theme.colors.primaryBg};
  color: ${({ theme }) => theme.colors.onPrimary};
  box-shadow: ${({ theme }) => theme.shadows.modal};
  animation: ${pop} 0.6s cubic-bezier(0.2, 0.8, 0.2, 1) both;
  svg { width: 62%; height: 62%; }
  path {
    fill: none; stroke: currentColor; stroke-width: 4.5; stroke-linecap: round; stroke-linejoin: round;
    stroke-dasharray: 40; stroke-dashoffset: 40;
    animation: ${draw} 0.45s 0.35s cubic-bezier(0.65, 0, 0.35, 1) forwards;
  }
  @media (prefers-reduced-motion: reduce) {
    animation: none;
    path { animation: none; stroke-dashoffset: 0; }
  }
`;

const Title = styled.h1`
  font-size: ${({ $size }) => ($size === "lg" ? "2.5rem" : "1.5rem")};
  font-weight: 700; letter-spacing: -0.035em; line-height: 1.1;
  color: ${({ theme }) => theme.colors.ink};
  ${({ theme }) => theme.media.mobile} { font-size: ${({ $size }) => ($size === "lg" ? "1.875rem" : "1.375rem")}; }
`;

const Subtitle = styled.p`
  max-width: 32rem;
  font-size: 1rem; line-height: 1.5;
  color: ${({ theme }) => theme.colors.textSecondary};
  b { color: ${({ theme }) => theme.colors.ink}; font-weight: 600; }
`;
