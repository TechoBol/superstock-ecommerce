import { useEffect, useState } from "react";
import styled, { css, keyframes } from "styled-components";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { ROUTES } from "@/constants/routes";

const ROTATE_MS = 7000;

/**
 * Banners de la portada (se cargan desde el panel → Tienda online → Banners).
 * Estilo vitrina: ocupa todo el ancho, con título, texto y botones centrados
 * arriba; la imagen cubre el fondo. Segundo botón fijo "Ver ofertas" (salvo
 * que el banner ya lleve a ofertas).
 */
export function BannerCarousel({ banners }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = banners.length;
  const go = (n) => setI((n + count) % count);

  useEffect(() => {
    if (count < 2 || paused) return undefined;
    const t = setInterval(() => setI((n) => (n + 1) % count), ROTATE_MS);
    return () => clearInterval(t);
  }, [count, paused]);

  const b = banners[Math.min(i, count - 1)];
  const onImage = Boolean(b.image);
  const external = b.link && !b.link.startsWith("/");
  const hasMain = Boolean(b.link && b.buttonText);
  const showOffers = b.link !== ROUTES.offers;

  return (
    <Wrap
      aria-roledescription="carrusel"
      aria-label="Promociones"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <Slide key={b.id} $image={b.image} aria-live={paused ? "polite" : "off"}>
        <Copy $onImage={onImage}>
          <h2>{b.title}</h2>
          {b.text && <p>{b.text}</p>}
          {(hasMain || showOffers) && (
            <Ctas>
              {hasMain && (
                <Button size="lg" {...(external ? { href: b.link } : { to: b.link })}>{b.buttonText}</Button>
              )}
              {showOffers && (
                <SecondaryButton size="lg" variant="outline" to={ROUTES.offers} $onImage={onImage}>
                  Ver ofertas
                </SecondaryButton>
              )}
            </Ctas>
          )}
        </Copy>
      </Slide>
      {count > 1 && (
        <>
          <Arrow type="button" $side="left" aria-label="Anterior" onClick={() => go(i - 1)}><ChevronLeft size={22} /></Arrow>
          <Arrow type="button" $side="right" aria-label="Siguiente" onClick={() => go(i + 1)}><ChevronRight size={22} /></Arrow>
          <Dots>
            {banners.map((x, n) => (
              <Dot
                key={x.id}
                type="button"
                aria-label={`Banner ${n + 1}`}
                aria-current={n === i || undefined}
                $active={n === i}
                $onImage={onImage}
                onClick={() => go(n)}
              />
            ))}
          </Dots>
        </>
      )}
    </Wrap>
  );
}

const fadeIn = keyframes`
  from { opacity: 0; transform: translateY(0.75rem); }
  to   { opacity: 1; transform: translateY(0); }
`;

/* De borde a borde: sin ancho máximo, sin margen ni esquinas redondeadas */
const Wrap = styled.section`
  position: relative;
  width: 100%;
`;
const Slide = styled.div`
  min-height: clamp(28rem, 72vh, 44rem);
  display: flex;
  justify-content: center;
  align-items: flex-start;
  background: ${({ $image, theme }) =>
    $image ? `${theme.banner.shade}, url("${$image}") center / cover` : theme.banner.plainBg};
  ${({ theme }) => theme.media.tablet} { min-height: clamp(26rem, 64vh, 36rem); }
  ${({ theme }) => theme.media.mobile} { min-height: 30rem; }
`;
const Copy = styled.div`
  width: 100%;
  max-width: 50rem;
  padding: 4.5rem 1.5rem 5rem;
  text-align: center;
  color: ${({ $onImage, theme }) => ($onImage ? theme.banner.onImage : theme.colors.ink)};
  animation: ${fadeIn} 0.6s cubic-bezier(0.2, 0.8, 0.2, 1) both;
  h2 {
    font-size: 3.5rem;
    font-weight: 700;
    line-height: 1.05;
    letter-spacing: ${({ theme }) => theme.font.tracking.display};
  }
  p {
    margin-top: 0.75rem;
    font-size: 1.5rem;
    line-height: 1.35;
    color: ${({ $onImage, theme }) => ($onImage ? theme.banner.onImageSoft : theme.colors.textSecondary)};
  }
  ${({ theme }) => theme.media.tablet} {
    padding-top: 3.5rem;
    h2 { font-size: 2.75rem; }
    p { font-size: 1.25rem; }
  }
  ${({ theme }) => theme.media.mobile} {
    padding: 2.75rem 1.25rem 4rem;
    h2 { font-size: 2.125rem; }
    p { font-size: 1.0625rem; }
  }
  @media (prefers-reduced-motion: reduce) { animation: none; }
`;
const Ctas = styled.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.875rem;
  margin-top: 1.75rem;
  ${({ theme }) => theme.media.mobile} {
    flex-direction: column;
    align-items: stretch;
    max-width: 20rem;
    margin-left: auto;
    margin-right: auto;
  }
`;
/* Botón con borde: transparente sobre la foto (borde y texto claros) */
const SecondaryButton = styled(Button)`
  && {
    background: transparent;
    ${({ $onImage, theme }) =>
      $onImage &&
      css`
        color: ${theme.banner.onImage};
        border-color: ${theme.banner.outlineOnImage};
      `}
  }
  &&:hover {
    background: ${({ $onImage, theme }) => ($onImage ? theme.banner.outlineHoverBg : theme.colors.surface)};
    ${({ $onImage, theme }) => $onImage && css`color: ${theme.banner.onImage};`}
  }
`;
const Arrow = styled.button`
  position: absolute; top: 50%; transform: translateY(-50%);
  ${({ $side }) => ($side === "left" ? "left: 1.5rem;" : "right: 1.5rem;")}
  width: 2.75rem; height: 2.75rem; display: grid; place-items: center;
  border: 0; border-radius: 50%;
  background: ${({ theme }) => theme.banner.navBg}; color: ${({ theme }) => theme.banner.navText}; cursor: pointer;
  &:hover { background: ${({ theme }) => theme.banner.navBgHover}; }
  ${({ theme }) => theme.media.mobile} { display: none; }
`;
const Dots = styled.div`
  position: absolute; bottom: 1.5rem; left: 50%; transform: translateX(-50%);
  display: flex; gap: 0.5rem;
`;
const Dot = styled.button`
  width: ${({ $active }) => ($active ? "1.5rem" : "0.5rem")}; height: 0.5rem;
  border: 0; border-radius: 999px; padding: 0; cursor: pointer;
  background: ${({ $active, $onImage, theme }) =>
    $onImage
      ? ($active ? theme.banner.dotActive : theme.banner.dotIdle)
      : ($active ? theme.banner.dotActivePlain : theme.banner.dotIdlePlain)};
  transition: width 0.2s ease;
`;
