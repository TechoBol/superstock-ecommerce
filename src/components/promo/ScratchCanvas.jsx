import { useEffect, useRef } from "react";
import styled, { useTheme } from "styled-components";

const BRUSH = 38; // grosor del "dedo" en px
const REVEAL_AT = 0.5; // a partir de este % raspado se descubre todo
const SAMPLE_STEP = 10; // cada cuántos px se mide lo raspado

/**
 * Lámina plateada para raspar con el dedo o el mouse (canvas propio, sin
 * librerías). Debajo va el premio (children). Al raspar la mitad se descubre
 * sola. `revealed` la quita desde afuera (botón "Revelar sin raspar").
 * onStart: primer toque · onComplete: quedó descubierta · onScratchAt(x, y): por dónde va el dedo (pantalla).
 */
export function ScratchCanvas({ revealed, onStart, onComplete, onScratchAt, label = "Raspa aquí", children }) {
  const theme = useTheme();
  const wrap = useRef(null);
  const canvas = useRef(null);
  const state = useRef({ drawing: false, last: null, started: false, done: false, moves: 0 });
  const callbacks = useRef({ onStart, onComplete, onScratchAt });
  useEffect(() => {
    callbacks.current = { onStart, onComplete, onScratchAt };
  }, [onStart, onComplete, onScratchAt]);

  // Dibuja la lámina (y la vuelve a dibujar si cambia el tamaño antes de raspar)
  useEffect(() => {
    const el = canvas.current;
    const box = wrap.current;
    if (!el || !box) return undefined;
    const paint = () => {
      if (state.current.started) return; // ya se está raspando: no se repinta
      // clientWidth/Height: tamaño real sin la escala de la animación del modal
      const width = box.clientWidth;
      const height = box.clientHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      el.width = Math.round(width * dpr);
      el.height = Math.round(height * dpr);
      el.style.width = `${width}px`;
      el.style.height = `${height}px`;
      const ctx = el.getContext("2d");
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const s = theme.scratch;

      const g = ctx.createLinearGradient(0, 0, width, height);
      g.addColorStop(0, s.foilFrom);
      g.addColorStop(0.5, s.foilTo);
      g.addColorStop(1, s.foilFrom);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, width, height);

      // Brillo diagonal
      const shine = ctx.createLinearGradient(0, 0, width, 0);
      shine.addColorStop(0.25, s.foilShineClear);
      shine.addColorStop(0.45, s.foilShine);
      shine.addColorStop(0.6, s.foilShineClear);
      ctx.fillStyle = shine;
      ctx.fillRect(0, 0, width, height);

      // Destellos repartidos (siempre los mismos: semilla fija)
      let seed = 7;
      const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
      ctx.fillStyle = s.foilSpeck;
      for (let i = 0; i < Math.round((width * height) / 900); i++) {
        ctx.beginPath();
        ctx.arc(rand() * width, rand() * height, rand() * 1.6 + 0.4, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.fillStyle = s.foilText;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = `700 ${Math.max(16, Math.min(26, width / 12))}px ${theme.font.family}`;
      ctx.fillText(label.toUpperCase(), width / 2, height / 2 - 8);
      ctx.font = `500 13px ${theme.font.family}`;
      ctx.fillText("con el dedo o el mouse", width / 2, height / 2 + 18);
    };
    paint();
    const ro = new ResizeObserver(paint);
    ro.observe(box);
    return () => ro.disconnect();
  }, [theme, label]);

  const finish = () => {
    if (state.current.done) return;
    state.current.done = true;
    callbacks.current.onComplete?.();
  };

  useEffect(() => {
    if (revealed) state.current.done = true;
  }, [revealed]);

  const point = (e) => {
    const r = canvas.current.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };

  const scratch = (from, to) => {
    const ctx = canvas.current.getContext("2d");
    ctx.globalCompositeOperation = "destination-out";
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = BRUSH;
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(to.x, to.y);
    ctx.stroke();
  };

  // Porción raspada, midiendo una grilla de píxeles (rápido)
  const scratchedRatio = () => {
    const el = canvas.current;
    const { data } = el.getContext("2d").getImageData(0, 0, el.width, el.height);
    const step = Math.max(1, Math.round(SAMPLE_STEP * (el.width / el.clientWidth)));
    let clear = 0;
    let total = 0;
    for (let y = 0; y < el.height; y += step) {
      for (let x = 0; x < el.width; x += step) {
        total += 1;
        if (data[(y * el.width + x) * 4 + 3] < 64) clear += 1;
      }
    }
    return total ? clear / total : 0;
  };

  const onDown = (e) => {
    if (state.current.done) return;
    e.preventDefault();
    canvas.current.setPointerCapture?.(e.pointerId);
    const p = point(e);
    state.current.drawing = true;
    state.current.last = p;
    if (!state.current.started) {
      state.current.started = true;
      callbacks.current.onStart?.();
    }
    scratch(p, { x: p.x + 0.1, y: p.y + 0.1 });
    callbacks.current.onScratchAt?.(e.clientX, e.clientY);
  };

  const onMove = (e) => {
    if (!state.current.drawing || state.current.done) return;
    const p = point(e);
    scratch(state.current.last, p);
    state.current.last = p;
    callbacks.current.onScratchAt?.(e.clientX, e.clientY);
    state.current.moves += 1;
    if (state.current.moves % 8 === 0 && scratchedRatio() >= REVEAL_AT) finish();
  };

  const onUp = () => {
    if (!state.current.drawing) return;
    state.current.drawing = false;
    if (!state.current.done && scratchedRatio() >= REVEAL_AT) finish();
  };

  return (
    <Wrap ref={wrap}>
      {children}
      <Foil
        ref={canvas}
        $gone={revealed}
        aria-hidden="true"
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onPointerLeave={onUp}
      />
    </Wrap>
  );
}

const Wrap = styled.div`
  position: relative;
  overflow: hidden;
  border-radius: ${({ theme }) => theme.radii.xl};
  user-select: none;
`;

const Foil = styled.canvas`
  position: absolute;
  inset: 0;
  touch-action: none; /* que el dedo raspe en vez de mover la página */
  cursor: grab;
  opacity: ${({ $gone }) => ($gone ? 0 : 1)};
  pointer-events: ${({ $gone }) => ($gone ? "none" : "auto")};
  transition: opacity 0.6s ease;
  @media (prefers-reduced-motion: reduce) { transition: none; }
`;
