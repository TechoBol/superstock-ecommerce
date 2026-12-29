import { useEffect, useRef, useState } from "react";
import styled, { css } from "styled-components";
import { prefersReducedMotion } from "@/utils/halo";

/**
 * Aparición suave al entrar en pantalla (fundido + leve subida), una sola vez.
 * Sin IntersectionObserver o con "reducir movimiento" el contenido se ve directo.
 */
export function Reveal({ children, delay = 0, as, className }) {
  const ref = useRef(null);
  const [state, setState] = useState("idle"); // idle → visible inmediato · waiting → animando al entrar

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined" || prefersReducedMotion()) return undefined;
    // Lo que ya está a la vista al cargar no se anima (evita parpadeo arriba)
    const r = el.getBoundingClientRect();
    if (r.top < window.innerHeight * 0.9) return undefined;
    setState("waiting");
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setState("shown");
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <Box ref={ref} as={as} className={className} $state={state} $delay={delay}>
      {children}
    </Box>
  );
}

const Box = styled.div`
  ${({ $state, $delay }) =>
    $state !== "idle" &&
    css`
      transition: opacity 0.8s cubic-bezier(0.2, 0.8, 0.2, 1) ${$delay}ms, transform 0.8s cubic-bezier(0.2, 0.8, 0.2, 1) ${$delay}ms;
      opacity: ${$state === "shown" ? 1 : 0};
      transform: ${$state === "shown" ? "none" : "translateY(1.5rem)"};
    `}
`;
