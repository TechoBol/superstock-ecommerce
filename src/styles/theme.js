/**
 * Tema de la tienda (sale de los diseños del rediseño del ecommerce, hoy Rhinocons).
 * Ningún color ni tamaño va escrito a mano en los componentes: todo sale de aquí.
 * Las medidas están en rem (1rem = 16px), así la app escala con el navegador.
 *
 * Dos paletas: clara y oscura (gris carbón neutro; el verde solo como acento).
 * Cada color tiene un solo uso:
 *   bg          fondo de la página, tarjetas e inputs
 *   ink         texto principal
 *   inkBg       fondos oscuros (barra superior, avisos, chips activos) — con onPrimary encima
 *   primary     enlaces, íconos y bordes de acento
 *   primaryBg   botones y rellenos verdes — con onPrimary encima
 *   onPrimary   texto sobre inkBg / primaryBg
 */
const light = {
  colors: {
    bg: "#FFFFFF",
    ink: "#163020",
    inkBg: "#163020",
    primary: "#304D30",
    primaryBg: "#304D30",
    primaryBgHover: "#163020",
    onPrimary: "#FFFFFF",
    surface: "#EEF0E5",      // fondos suaves: buscador, tarjetas de categoría, fotos
    surfaceAlt: "#F6F7F1",   // paneles: resumen del carrito, beneficios
    sage: "#B6C4B6",         // bordes de controles (inputs, stepper, selects)
    border: "#DDE3D7",       // separadores de listas y tablas
    borderSoft: "#E3E8DE",   // borde del encabezado
    textSecondary: "#4A5E4A",
    textMuted: "#6B7C6B",
    onDark: "#D7DFD3",       // texto secundario sobre fondo oscuro
    onDarkStrong: "#EEF0E5",
    onDarkGlass: "rgba(238, 240, 229, 0.12)",
    onDarkGlassHover: "rgba(238, 240, 229, 0.2)",
    headerGlass: "rgba(255, 255, 255, 0.86)",
    overlay: "rgba(22, 48, 32, 0.45)",
    danger: "#9A3B2B",
    dangerBg: "#F6E7E3",
    favorite: "#C8372D", // corazón de favoritos guardado
  },
  // Raspa y gana: lámina plateada, premio dorado y confeti
  scratch: {
    foilFrom: "#D9DCD3",
    foilTo: "#A9B0A2",
    foilShine: "rgba(255, 255, 255, 0.55)",
    foilShineClear: "rgba(255, 255, 255, 0)",
    foilSpeck: "rgba(255, 255, 255, 0.35)",
    foilText: "#4E574C",
    prize: "#B8892B",
    prizeBg: "#FBF4E2",
    prizeBorder: "#E9D7A8",
    pulse: "#D9534F",
    pulseClear: "rgba(217, 83, 79, 0)",
  },
  // Banners con foto: sombra para leer el texto y controles del carrusel
  banner: {
    // Sombra de arriba hacia abajo: el texto va centrado arriba
    shade: "linear-gradient(180deg, rgba(0, 0, 0, 0.62) 0%, rgba(0, 0, 0, 0.32) 38%, rgba(0, 0, 0, 0) 68%)",
    plainBg: "#F6F7F1",               // banner sin imagen
    onImage: "#FFFFFF",
    onImageSoft: "rgba(255, 255, 255, 0.9)",
    outlineOnImage: "rgba(255, 255, 255, 0.85)",
    outlineHoverBg: "rgba(255, 255, 255, 0.16)",
    navBg: "rgba(255, 255, 255, 0.85)",
    navBgHover: "#FFFFFF",
    navText: "#111111",
    dotActive: "#FFFFFF",
    dotIdle: "rgba(255, 255, 255, 0.55)",
    dotActivePlain: "#163020",
    dotIdlePlain: "rgba(22, 48, 32, 0.25)",
  },
  // El QR de pago va siempre oscuro sobre blanco (en los dos modos) para que lo lean los bancos
  qr: { bg: "#FFFFFF", fg: "#111111" },
  // Fotos de producto enteras: el blanco de la foto se funde con el fondo suave
  photo: { pad: "9%", blend: "multiply" },
  // Selector de ubicación (mapa de OpenStreetMap)
  // Logo Rhinocons: edificios azules; en oscuro se aclaran para que se lean
  brand: {
    text: "#245E86",
    markFilter: "none",
    markFilterOnDark: "brightness(0) invert(1)",
  },
  map: {
    pin: "#304D30",
    pinRing: "#FFFFFF",
    pinShadow: "rgba(22, 48, 32, 0.35)",
    branchBg: "#FFFFFF",
    branchFg: "#304D30",
    branchBorder: "#304D30",
    tileFilter: "none",
    bg: "#EEF0E5",
  },
  // Halo del cambio de modo (mismo efecto que el panel)
  halo: { edge: "#F26B1D", mid: "#E0315A", core: "#6A3DE8" },
  // Momentos felices (pago confirmado, entrega, cupón): confeti y brillo detrás del check
  celebrate: {
    confetti: ["#F26B1D", "#E0315A", "#6A3DE8", "#304D30", "#E8B64C", "#5FB3A1"],
    glowEdge: "rgba(242, 107, 29, 0.35)",
    glowMid: "rgba(224, 49, 90, 0.22)",
    glowCore: "rgba(106, 61, 232, 0.18)",
  },
  shadows: {
    control: "0 1px 3px rgba(22, 48, 32, 0.25)",
    popover: "0 24px 48px rgba(22, 48, 32, 0.18), 0 0 0 1px #DDE3D7",
    drawer: "-24px 0 48px rgba(22, 48, 32, 0.18)",
    modal: "0 32px 64px rgba(22, 48, 32, 0.25)",
    focus: "0 0 0 3px rgba(48, 77, 48, 0.25)",
  },
};

const dark = {
  colors: {
    bg: "#161817",
    ink: "#ECEEEA",
    inkBg: "#0D0F0E",
    primary: "#9CC79A",
    primaryBg: "#3E6A3E",
    primaryBgHover: "#4B7D4B",
    onPrimary: "#FFFFFF",
    surface: "#222624",
    surfaceAlt: "#1C1F1E",
    sage: "#3D4541",
    border: "#2C312E",
    borderSoft: "#262A28",
    textSecondary: "#B4BCB5",
    textMuted: "#8B948C",
    onDark: "#C9CFC9",
    onDarkStrong: "#ECEEEA",
    onDarkGlass: "rgba(236, 238, 234, 0.1)",
    onDarkGlassHover: "rgba(236, 238, 234, 0.18)",
    headerGlass: "rgba(22, 24, 23, 0.86)",
    overlay: "rgba(0, 0, 0, 0.6)",
    danger: "#EE9483",
    dangerBg: "#3A2320",
    favorite: "#F0645A",
  },
  scratch: {
    foilFrom: "#8E948A",
    foilTo: "#5F665B",
    foilShine: "rgba(255, 255, 255, 0.35)",
    foilShineClear: "rgba(255, 255, 255, 0)",
    foilSpeck: "rgba(255, 255, 255, 0.2)",
    foilText: "#ECEEEA",
    prize: "#E0B456",
    prizeBg: "#2D2716",
    prizeBorder: "#5C4B22",
    pulse: "#F0645A",
    pulseClear: "rgba(240, 100, 90, 0)",
  },
  banner: {
    shade: "linear-gradient(180deg, rgba(0, 0, 0, 0.72) 0%, rgba(0, 0, 0, 0.42) 38%, rgba(0, 0, 0, 0.08) 70%)",
    plainBg: "#1C1F1E",
    onImage: "#FFFFFF",
    onImageSoft: "rgba(255, 255, 255, 0.88)",
    outlineOnImage: "rgba(255, 255, 255, 0.8)",
    outlineHoverBg: "rgba(255, 255, 255, 0.14)",
    navBg: "rgba(22, 24, 23, 0.8)",
    navBgHover: "#222624",
    navText: "#ECEEEA",
    dotActive: "#FFFFFF",
    dotIdle: "rgba(255, 255, 255, 0.45)",
    dotActivePlain: "#ECEEEA",
    dotIdlePlain: "rgba(236, 238, 234, 0.3)",
  },
  qr: { bg: "#FFFFFF", fg: "#111111" },
  // En oscuro no se funde (multiply la oscurecería): la foto se ve tal cual
  photo: { pad: "9%", blend: "normal" },
  brand: {
    text: "#ECEEEA",
    markFilter: "brightness(1.9) saturate(0.75)",
    markFilterOnDark: "brightness(0) invert(1)",
  },
  map: {
    pin: "#9CC79A",
    pinRing: "#161817",
    pinShadow: "rgba(0, 0, 0, 0.55)",
    branchBg: "#222624",
    branchFg: "#9CC79A",
    branchBorder: "#9CC79A",
    // mapa claro → oscuro neutro (sin tinte verde)
    tileFilter: "invert(1) hue-rotate(180deg) brightness(0.88) contrast(0.92) saturate(0.35)",
    bg: "#1C1F1E",
  },
  halo: { edge: "#FFA23A", mid: "#FF4D6D", core: "#7C5CFF" },
  celebrate: {
    confetti: ["#FFA23A", "#FF4D6D", "#7C5CFF", "#9CC79A", "#F2C96B", "#6FD0BC"],
    glowEdge: "rgba(255, 162, 58, 0.4)",
    glowMid: "rgba(255, 77, 109, 0.28)",
    glowCore: "rgba(124, 92, 255, 0.24)",
  },
  shadows: {
    control: "0 1px 3px rgba(0, 0, 0, 0.5)",
    popover: "0 24px 48px rgba(0, 0, 0, 0.5), 0 0 0 1px #2C312E",
    drawer: "-24px 0 48px rgba(0, 0, 0, 0.5)",
    modal: "0 32px 64px rgba(0, 0, 0, 0.6)",
    focus: "0 0 0 3px rgba(156, 199, 154, 0.3)",
  },
};

/** Lo que no cambia entre modos: tipografía, radios, medidas y breakpoints. */
const base = {
  font: {
    family: "Inter, system-ui, -apple-system, 'Segoe UI', sans-serif",
    size: {
      xs: "0.75rem",    // 12
      sm: "0.8125rem",  // 13
      md: "0.875rem",   // 14
      base: "0.9375rem",// 15
      lg: "1rem",       // 16
      xl: "1.0625rem",  // 17
      "2xl": "1.25rem", // 20
      "3xl": "1.5rem",  // 24
      "4xl": "1.75rem", // 28
      "5xl": "2.5rem",  // 40
      "6xl": "2.75rem", // 44
      "7xl": "3.5rem",  // 56
      hero: "4.5rem",   // 72
    },
    tracking: {
      tight: "-0.02em",
      title: "-0.035em",
      display: "-0.045em",
    },
  },
  radii: {
    sm: "0.75rem",   // 12 inputs
    md: "0.875rem",  // 14 opciones
    lg: "1.125rem",  // 18 miniaturas, avisos
    xl: "1.375rem",  // 22 fotos de producto
    "2xl": "1.5rem", // 24 paneles
    "3xl": "1.75rem",// 28 banners
    pill: "999px",
  },
  layout: {
    maxWidth: "75rem",   // 1200
    gutter: "1.5rem",    // 24
    section: "6rem",     // 96 entre secciones del inicio
    headerHeight: "4.5rem",
  },
  // Usar dentro de styled: ${({ theme }) => theme.media.mobile} { ... }
  media: {
    mobile: "@media (max-width: 640px)",
    tablet: "@media (max-width: 900px)",
    desktop: "@media (min-width: 901px)",
  },
};

export const themes = {
  light: { mode: "light", ...base, ...light },
  dark: { mode: "dark", ...base, ...dark },
};

/** Paleta clara (para lo que se lee fuera de React). */
export const theme = themes.light;
