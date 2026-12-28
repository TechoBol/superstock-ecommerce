import { useEffect, useState } from "react";
import styled from "styled-components";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/Button";

const ROTATE_MS = 7000;

/** Banners de la portada (se cargan desde el panel → Tienda online → Banners). */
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
  const external = b.link && !b.link.startsWith("/");

  return (
    <Wrap
      aria-roledescription="carrusel"
      aria-label="Promociones"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <Slide $image={b.image} aria-live={paused ? "polite" : "off"}>
        <Copy $onImage={Boolean(b.image)}>
          <h2>{b.title}</h2>
          {b.text && <p>{b.text}</p>}
          {b.link && b.buttonText && (
            <Button size="lg" {...(external ? { href: b.link } : { to: b.link })}>{b.buttonText}</Button>
          )}
        </Copy>
      </Slide>
      {count > 1 && (
        <>
          <Arrow type="button" $side="left" aria-label="Anterior" onClick={() => go(i - 1)}><ChevronLeft size={22} /></Arrow>
          <Arrow type="button" $side="right" aria-label="Siguiente" onClick={() => go(i + 1)}><ChevronRight size={22} /></Arrow>
          <Dots>
            {banners.map((x, n) => (
              <Dot key={x.id} type="button" aria-label={`Banner ${n + 1}`} aria-current={n === i || undefined} $active={n === i} onClick={() => go(n)} />
            ))}
          </Dots>
        </>
      )}
    </Wrap>
  );
}

const Wrap = styled.section`
  position: relative;
  max-width: ${({ theme }) => theme.layout?.maxWidth ?? "80rem"};
  margin: 1.5rem auto 0;
  padding: 0 1.5rem;
  ${({ theme }) => theme.media.mobile} { padding: 0 1rem; margin-top: 1rem; }
`;
const Slide = styled.div`
  min-height: 24rem;
  display: flex; align-items: flex-end;
  border-radius: ${({ theme }) => theme.radii.xl};
  overflow: hidden;
  background: ${({ $image, theme }) =>
    $image ? `linear-gradient(90deg, rgba(0,0,0,.6), rgba(0,0,0,.1) 70%), url("${$image}") center / cover` : theme.colors.surface};
  ${({ theme }) => theme.media.mobile} { min-height: 18rem; }
`;
const Copy = styled.div`
  max-width: 36rem;
  padding: 2.5rem 3rem;
  color: ${({ $onImage, theme }) => ($onImage ? "#fff" : theme.colors.ink)};
  h2 { font-size: 2.5rem; font-weight: 700; line-height: 1.08; letter-spacing: -0.02em; }
  p { margin-top: 0.75rem; font-size: 1.125rem; line-height: 1.45; opacity: 0.92; }
  a, button { margin-top: 1.5rem; }
  ${({ theme }) => theme.media.mobile} {
    padding: 1.5rem;
    h2 { font-size: 1.75rem; }
    p { font-size: 1rem; }
  }
`;
const Arrow = styled.button`
  position: absolute; top: 50%; transform: translateY(-50%);
  ${({ $side }) => ($side === "left" ? "left: 2.25rem;" : "right: 2.25rem;")}
  width: 2.75rem; height: 2.75rem; display: grid; place-items: center;
  border: 0; border-radius: 50%;
  background: rgba(255, 255, 255, 0.85); color: #111; cursor: pointer;
  &:hover { background: #fff; }
  ${({ theme }) => theme.media.mobile} { display: none; }
`;
const Dots = styled.div`
  position: absolute; bottom: 1rem; left: 50%; transform: translateX(-50%);
  display: flex; gap: 0.5rem;
`;
const Dot = styled.button`
  width: ${({ $active }) => ($active ? "1.5rem" : "0.5rem")}; height: 0.5rem;
  border: 0; border-radius: 999px; padding: 0; cursor: pointer;
  background: ${({ $active }) => ($active ? "#fff" : "rgba(255,255,255,.55)")};
  transition: width 0.2s ease;
`;
