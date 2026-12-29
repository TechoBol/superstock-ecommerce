import { flushSync } from "react-dom";

/**
 * Efectos de halo de la tienda (mismo efecto que el cambio de modo del panel).
 *
 * - haloReveal(apply, opts): la pantalla nueva entra recortada por un círculo
 *   con borde de olas y una membrana de puntos de luz (View Transitions).
 * - haloBurst(opts): la membrana de puntos como una ola que sale del punto
 *   indicado; con `ripple`, la ola "empuja" los elementos de la página al pasar.
 * - haloTrail(colors): ondas chiquitas bajo el dedo (p. ej. mientras se raspa).
 * - confettiBurst(opts): confeti que salta desde un punto y cae.
 * - celebrate(opts): ola completa + onda en la interfaz + confeti + vibración.
 *
 * Con "reducir movimiento" no se anima nada (se aplica el cambio y listo).
 * Los colores llegan del tema (theme.halo / theme.celebrate): ninguno va aquí.
 */

export const prefersReducedMotion = () =>
  typeof window !== "undefined" && Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);

/** Centro del clic (o del botón, si se usó el teclado). */
export const originFromEvent = (e) => {
  if (!e) return undefined;
  if (e.clientX || e.clientY) return { x: e.clientX, y: e.clientY };
  return originOf(e.currentTarget);
};

/** Centro de un elemento en pantalla. */
export const originOf = (el) => {
  const rect = el?.getBoundingClientRect?.();
  return rect ? { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 } : undefined;
};

const center = () => ({ x: window.innerWidth / 2, y: window.innerHeight / 2 });
const coverFrom = ({ x, y }) => Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y)) + 90;

// ── Tiempos ──
const THEME_MS = 1400; // cambio de modo (como en el panel)
const WAVE_MS = 2600; // ola de celebración: lenta, para que se vea pasar
const SMALL_WAVE_MS = 1500;

// ── Forma de la ola ──
const WAVE_FRAMES = 48;
const WAVE_POINTS = 160;
const DOT_GAP = 8;
const HALO_NAME = "theme-halo";

const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
/** Inversa de easeInOut: en qué momento (0–1) la ola llega a la fracción x del radio. */
const easeInOutInverse = (x) => (x < 0.5 ? Math.cbrt(x / 4) : 1 - Math.cbrt(2 * (1 - x)) / 2);

const haloShape = (t, cover) => {
  const r = cover * easeInOut(t);
  const amp = Math.min(r * 0.1, 64) * Math.sin(Math.PI * Math.min(1, t * 1.1));
  return { r, amp, phase: t * Math.PI * 3 };
};

const edgeAt = (a, shape) =>
  Math.max(0, shape.r + shape.amp * (Math.sin(a * 12 + shape.phase) * 0.65 + Math.sin(a * 19 - shape.phase * 1.4) * 0.35));

const waveFrames = (x, y, cover) =>
  Array.from({ length: WAVE_FRAMES + 1 }, (_, f) => {
    const shape = haloShape(f / WAVE_FRAMES, cover);
    const points = Array.from({ length: WAVE_POINTS }, (_, i) => {
      const a = (i / WAVE_POINTS) * Math.PI * 2;
      const rr = edgeAt(a, shape);
      return `${(x + rr * Math.cos(a)).toFixed(1)}px ${(y + rr * Math.sin(a)).toFixed(1)}px`;
    });
    return { clipPath: `polygon(${points.join(", ")})` };
  });

// ── Pintado de la membrana de puntos ──
const hexToRgb = (hex) => {
  const h = hex.replace("#", "");
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
};
const mix = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k));
const TONES = 8;
const ALPHAS = 4;

/** Rellenos (tono × opacidad) del degradé borde → medio → centro. */
const fillsFor = (colors) => {
  const C = [hexToRgb(colors.edge), hexToRgb(colors.mid), hexToRgb(colors.core)];
  const tones = Array.from({ length: TONES }, (_, i) => {
    const k = i / (TONES - 1);
    return k < 0.35 ? mix(C[0], C[1], k / 0.35) : mix(C[1], C[2], (k - 0.35) / 0.65);
  });
  return Array.from({ length: TONES * ALPHAS }, (_, idx) => {
    const tone = tones[Math.floor(idx / ALPHAS)];
    const level = ((idx % ALPHAS) + 1) / ALPHAS;
    return `rgba(${tone[0]}, ${tone[1]}, ${tone[2]}, ${level.toFixed(2)})`;
  });
};

/** Dibuja en `buckets` los puntos de una ola { x, y, cover } en el instante t (0–1). */
const paintWave = (buckets, wave, t, W, H) => {
  const { x, y, cover, gap = DOT_GAP } = wave;
  const bandIn = Math.min(220, cover * 0.45);
  const bandOut = Math.min(30, cover * 0.08);
  const rings = Math.ceil((bandIn + bandOut) / gap);
  const shape = haloShape(t, cover);
  const fade = t < 0.8 ? 1 : Math.max(0, (1 - t) / 0.2);
  if (shape.r <= 2 || fade <= 0) return;
  for (let ring = 0; ring <= rings; ring++) {
    const d = -bandOut + ring * gap;
    const steps = Math.max(18, Math.round((Math.PI * 2 * Math.max(shape.r - d, 6)) / gap));
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * Math.PI * 2 + ring * 0.11;
      const rr = edgeAt(a, shape) - d;
      if (rr <= 0) continue;
      const px = x + rr * Math.cos(a);
      const py = y + rr * Math.sin(a);
      if (px < -6 || py < -6 || px > W + 6 || py > H + 6) continue;
      const depth = Math.min(1, d >= 0 ? d / bandIn : -d / bandOut);
      const ridge = 0.5 + 0.5 * Math.sin(a * 5 + shape.phase * 1.7 + d * 0.035);
      const alpha = Math.min(1, (d >= 0 ? Math.pow(1 - depth, 0.75) : (1 - depth) * 0.5) * ridge * fade);
      if (!(alpha >= 0.04)) continue;
      const size = (d >= 0 ? 0.8 + 2.2 * Math.pow(1 - depth, 0.6) : 1) * (0.75 + 0.35 * ridge) * (gap / DOT_GAP);
      const tone = Math.min(TONES - 1, Math.round(Math.max(0, depth) * (TONES - 1)));
      const level = Math.min(ALPHAS - 1, Math.floor(alpha * ALPHAS));
      const path = buckets[tone * ALPHAS + level];
      path.moveTo(px + size, py);
      path.arc(px, py, size, 0, Math.PI * 2);
    }
  }
};

const fullCanvas = () => {
  const W = window.innerWidth;
  const H = window.innerHeight;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(W * dpr);
  canvas.height = Math.round(H * dpr);
  canvas.setAttribute("aria-hidden", "true");
  Object.assign(canvas.style, { position: "fixed", inset: "0", width: `${W}px`, height: `${H}px`, pointerEvents: "none", zIndex: "2147483647" });
  const ctx = canvas.getContext("2d");
  ctx?.scale(dpr, dpr);
  return { canvas, ctx, W, H };
};

/** Una ola de membrana en su propio canvas (se borra sola al terminar). */
const createMembrane = ({ x, y, cover, colors, duration, viewTransition = false }) => {
  const { canvas, ctx, W, H } = fullCanvas();
  if (viewTransition) canvas.style.setProperty("view-transition-name", HALO_NAME);
  let raf = 0;
  let done = () => {};
  const finished = new Promise((r) => (done = r));
  const stop = () => {
    cancelAnimationFrame(raf);
    canvas.remove();
    done();
  };
  if (!ctx) return { canvas, start: stop, stop, finished };
  const fills = fillsFor(colors);
  let startAt = 0;
  const frame = (now) => {
    if (!startAt) startAt = now;
    const t = Math.min(1, (now - startAt) / duration);
    ctx.clearRect(0, 0, W, H);
    const buckets = fills.map(() => new Path2D());
    paintWave(buckets, { x, y, cover }, t, W, H);
    buckets.forEach((path, idx) => {
      ctx.fillStyle = fills[idx];
      ctx.fill(path);
    });
    if (t < 1) raf = requestAnimationFrame(frame);
    else stop();
  };
  return { canvas, start: () => { raf = requestAnimationFrame(frame); }, stop, finished };
};

// ── La ola "empuja" la interfaz ──
const RIPPLE_TARGETS = "h1, h2, h3, h4, p, img, picture, button, a, input, textarea, label, li, small, strong, svg, [data-ripple]";
const RIPPLE_MAX = 260;
const RIPPLE_BUMP_MS = 900;

/**
 * Cuando la ola pasa por cada elemento visible (textos, botones, fotos…), este
 * se levanta y se aleja un poco del centro, con un brillo, y vuelve a su lugar:
 * como el agua cuando pasa una onda. Sincronizado con el radio de la ola.
 */
export const rippleInterface = ({ origin, cover, duration = WAVE_MS, strength = 1 } = {}) => {
  if (typeof document === "undefined" || prefersReducedMotion()) return;
  const { x, y } = origin ?? center();
  const reach = cover ?? coverFrom({ x, y });
  const W = window.innerWidth;
  const H = window.innerHeight;
  const all = [...document.body.querySelectorAll(RIPPLE_TARGETS)];
  const picked = new Set();
  for (const el of all) {
    if (picked.size >= RIPPLE_MAX * 2) break;
    if (el.closest("[data-no-ripple]")) continue;
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height || r.bottom < 0 || r.top > H || r.right < 0 || r.left > W) continue;
    if (r.width * r.height > W * H * 0.25) continue; // bloques enormes no
    picked.add(el);
  }
  // Solo el elemento de más afuera (un botón se mueve con su ícono, no por separado)
  const targets = [...picked].filter((el) => {
    for (let p = el.parentElement; p; p = p.parentElement) if (picked.has(p)) return false;
    return true;
  });
  targets.slice(0, RIPPLE_MAX).forEach((el) => {
    const r = el.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    const dist = Math.hypot(cx - x, cy - y);
    if (dist > reach) return;
    const ux = dist ? (cx - x) / dist : 0;
    const uy = dist ? (cy - y) / dist : 0;
    const near = 1 - dist / reach; // más fuerte cerca del centro
    const push = (5 + 9 * near) * strength;
    const lift = (3 + 4 * near) * strength;
    const grow = 1 + (0.025 + 0.035 * near) * strength;
    const delay = easeInOutInverse(Math.min(1, dist / reach)) * duration - 120;
    el.animate(
      [
        { transform: "none", filter: "none" },
        { transform: `translate(${(ux * push).toFixed(1)}px, ${(uy * push - lift).toFixed(1)}px) scale(${grow.toFixed(3)})`, filter: "brightness(1.12) saturate(1.2)", offset: 0.32 },
        { transform: `translate(${(-ux * push * 0.3).toFixed(1)}px, ${(-uy * push * 0.3).toFixed(1)}px) scale(${(1 - (grow - 1) * 0.3).toFixed(3)})`, filter: "none", offset: 0.62 },
        { transform: "none", filter: "none" },
      ],
      { duration: RIPPLE_BUMP_MS, delay: Math.max(0, delay), easing: "cubic-bezier(0.33, 0, 0.2, 1)", composite: "add" },
    );
  });
};

/**
 * La pantalla nueva entra con la ola de halo desde `origin`.
 * apply: cambia el estado (se ejecuta con flushSync para que React pinte dentro de la transición).
 * colors: { edge, mid, core } o una función que los da (se evalúa después de aplicar).
 * slow: ola de celebración (más lenta y empuja la interfaz nueva al pasar).
 */
export const haloReveal = (apply, { origin, colors, onFallback, slow = false } = {}) => {
  if (typeof document === "undefined" || !document.startViewTransition || prefersReducedMotion()) {
    onFallback?.();
    apply();
    return Promise.resolve();
  }
  const { x, y } = origin ?? center();
  const cover = coverFrom({ x, y });
  const duration = slow ? WAVE_MS : THEME_MS;
  let membrane = null;
  const transition = document.startViewTransition(() => {
    flushSync(apply);
    const c = typeof colors === "function" ? colors() : colors;
    if (c) {
      membrane = createMembrane({ x, y, cover, colors: c, duration, viewTransition: true });
      document.body.appendChild(membrane.canvas);
    }
  });
  transition.ready
    .then(() => {
      membrane?.start();
      if (slow) rippleInterface({ origin: { x, y }, cover, duration });
      document.documentElement.animate(waveFrames(x, y, cover), {
        duration,
        easing: "linear",
        pseudoElement: "::view-transition-new(root)",
      });
    })
    .catch(() => membrane?.stop());
  return transition.finished.catch(() => {}).finally(() => membrane?.stop());
};

/**
 * Ola de puntos desde `origin` (radio `radius` px; sin radio, toda la pantalla).
 * ripple: la ola empuja los elementos de la página al pasar.
 */
export const haloBurst = ({ origin, colors, radius, duration = WAVE_MS, ripple = true } = {}) => {
  if (typeof document === "undefined" || !colors || prefersReducedMotion()) return Promise.resolve();
  const o = origin ?? center();
  const cover = radius ?? coverFrom(o);
  const membrane = createMembrane({ ...o, cover, colors, duration });
  document.body.appendChild(membrane.canvas);
  membrane.start();
  if (ripple) rippleInterface({ origin: o, cover, duration, strength: radius ? 0.6 : 1 });
  return membrane.finished;
};

/**
 * Ondas chiquitas de halo donde va el dedo (un solo canvas para todas).
 * add(x, y): suma una onda · stop(): termina (las que quedan se apagan solas).
 */
export const haloTrail = (colors) => {
  if (typeof document === "undefined" || !colors || prefersReducedMotion()) return { add: () => {}, stop: () => {} };
  const fills = fillsFor(colors);
  const waves = [];
  let layer = null;
  let raf = 0;
  const DURATION = 900;
  const frame = (now) => {
    const { ctx, W, H } = layer;
    ctx.clearRect(0, 0, W, H);
    const buckets = fills.map(() => new Path2D());
    for (let i = waves.length - 1; i >= 0; i--) {
      const w = waves[i];
      if (!w.start) w.start = now;
      const t = (now - w.start) / DURATION;
      if (t >= 1) waves.splice(i, 1);
      else paintWave(buckets, w, t, W, H);
    }
    buckets.forEach((path, idx) => {
      ctx.fillStyle = fills[idx];
      ctx.fill(path);
    });
    if (waves.length) raf = requestAnimationFrame(frame);
    else {
      layer.canvas.remove();
      layer = null;
    }
  };
  return {
    add: (x, y) => {
      waves.push({ x, y, cover: 46 + Math.random() * 22, gap: 5, start: 0 });
      if (waves.length > 14) waves.shift();
      if (!layer) {
        layer = fullCanvas();
        if (!layer.ctx) {
          layer = null;
          return;
        }
        document.body.appendChild(layer.canvas);
        raf = requestAnimationFrame(frame);
      }
    },
    stop: () => {
      cancelAnimationFrame(raf);
      waves.length = 0;
      layer?.canvas.remove();
      layer = null;
    },
  };
};

/** Confeti: piezas que saltan desde `origin` y caen girando. colors: lista de colores. */
export const confettiBurst = ({ origin, colors, count = 90, spread = 1 } = {}) => {
  if (typeof document === "undefined" || !colors?.length || prefersReducedMotion()) return Promise.resolve();
  const { canvas, ctx, W, H } = fullCanvas();
  if (!ctx) return Promise.resolve();
  document.body.appendChild(canvas);
  const { x, y } = origin ?? { x: W / 2, y: H * 0.4 };
  const scale = Math.min(1, Math.max(0.85, W / 900)); // en el celular, piezas casi del mismo tamaño
  const pieces = Array.from({ length: count }, (_, i) => {
    const angle = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.1 * spread;
    const speed = (7 + Math.random() * 9) * scale;
    return {
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      w: (6 + Math.random() * 7) * scale,
      h: (3 + Math.random() * 4) * scale,
      rot: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 0.35,
      wobble: Math.random() * Math.PI * 2,
      color: colors[i % colors.length],
      round: i % 5 === 0,
    };
  });
  const LIFE = 3200;
  let startAt = 0;
  let last = 0;
  return new Promise((resolve) => {
    const frame = (now) => {
      if (!startAt) startAt = last = now;
      const dt = Math.min(2, (now - last) / 16.7);
      last = now;
      const t = (now - startAt) / LIFE;
      ctx.clearRect(0, 0, W, H);
      ctx.globalAlpha = t < 0.75 ? 1 : Math.max(0, (1 - t) / 0.25);
      for (const p of pieces) {
        p.vy += 0.26 * dt;
        p.vx *= Math.pow(0.985, dt);
        p.vy *= Math.pow(0.99, dt);
        p.wobble += 0.1 * dt;
        p.x += (p.vx + Math.sin(p.wobble) * 0.6) * dt;
        p.y += p.vy * dt;
        p.rot += p.vr * dt;
        if (p.y > H + 20) continue;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        if (p.round) {
          ctx.beginPath();
          ctx.arc(0, 0, p.h, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.scale(1, Math.cos(p.wobble)); // parece que voltea
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        }
        ctx.restore();
      }
      if (t < 1) requestAnimationFrame(frame);
      else {
        canvas.remove();
        resolve();
      }
    };
    requestAnimationFrame(frame);
  });
};

/**
 * Celebración: ola de halo que recorre la pantalla y empuja la interfaz,
 * confeti y una vibración corta en el celular.
 * theme: el tema de styled-components (usa theme.halo y theme.celebrate).
 * size: "full" (toda la pantalla) o "small" (onda corta, p. ej. un cupón).
 */
export const celebrate = ({ origin, theme, size = "full" } = {}) => {
  if (!theme || prefersReducedMotion()) return;
  const small = size === "small";
  haloBurst({ origin, colors: theme.halo, radius: small ? 300 : undefined, duration: small ? SMALL_WAVE_MS : WAVE_MS });
  window.setTimeout(
    () => confettiBurst({ origin, colors: theme.celebrate.confetti, count: small ? 40 : 110, spread: small ? 0.8 : 1 }),
    small ? 200 : 450,
  );
  try {
    navigator.vibrate?.(small ? 20 : [35, 60, 35]);
  } catch {
    /* sin vibración */
  }
};

/** Cuánto esperar para celebrar después de una pantalla que entró con la ola (haloReveal slow). */
export const AFTER_REVEAL_MS = 1500;

/** Para celebrar una sola vez por pedido en este navegador (al volver a entrar no se repite). */
const CELEBRATED_KEY = "ss-celebrated";
const readCelebrated = () => {
  try {
    return JSON.parse(localStorage.getItem(CELEBRATED_KEY) || "[]");
  } catch {
    return [];
  }
};
export const hasCelebrated = (key) => readCelebrated().includes(key);
export const markCelebrated = (key) => {
  try {
    const list = readCelebrated().filter((k) => k !== key);
    localStorage.setItem(CELEBRATED_KEY, JSON.stringify([key, ...list].slice(0, 60)));
  } catch {
    /* sin almacenamiento: se celebra de nuevo, no pasa nada */
  }
};
