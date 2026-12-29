/**
 * Tema único de la tienda (sale de los diseños "SuperStock — Rediseño ecommerce").
 * Ningún color ni tamaño va escrito a mano en los componentes: todo sale de aquí.
 * Las medidas están en rem (1rem = 16px), así la app escala con el navegador.
 */
export const theme = {
  colors: {
    ink: "#163020",          // texto principal, fondos oscuros (barra superior, banners)
    primary: "#304D30",      // botones, enlaces, acentos
    surface: "#EEF0E5",      // fondos suaves: buscador, tarjetas de categoría, fotos
    surfaceAlt: "#F6F7F1",   // paneles: resumen del carrito, beneficios
    white: "#FFFFFF",
    sage: "#B6C4B6",         // bordes de controles (inputs, stepper, selects)
    border: "#DDE3D7",       // separadores de listas y tablas
    borderSoft: "#E3E8DE",   // borde del encabezado
    textSecondary: "#4A5E4A",
    textMuted: "#6B7C6B",
    onDark: "#D7DFD3",       // texto secundario sobre fondo oscuro
    onDarkStrong: "#EEF0E5",
    onDarkGlass: "rgba(238, 240, 229, 0.12)",
    headerGlass: "rgba(255, 255, 255, 0.86)",
    overlay: "rgba(22, 48, 32, 0.45)",
    danger: "#9A3B2B",
    dangerBg: "#F6E7E3",
  },
  // Raspa y gana: lámina plateada, premio dorado y confeti
  scratch: {
    foilFrom: "#D9DCD3",
    foilTo: "#A9B0A2",
    foilShine: "rgba(255, 255, 255, 0.55)",
    foilShineClear: "rgba(255, 255, 255, 0)",
    foilSpeck: "rgba(255, 255, 255, 0.35)",
    foilText: "#4E574C",
    prize: "#B8892B",       // monto del premio y borde del ticket
    prizeBg: "#FBF4E2",     // fondo del premio debajo de la lámina
    prizeBorder: "#E9D7A8",
    pulse: "#D9534F",       // punto "sin reclamar"
    pulseClear: "rgba(217, 83, 79, 0)",
    confetti: ["#304D30", "#B8892B", "#D9534F", "#5B8DEF", "#7BC47F"],
  },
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
  shadows: {
    control: "0 1px 3px rgba(22, 48, 32, 0.25)",
    popover: "0 24px 48px rgba(22, 48, 32, 0.18), 0 0 0 1px #DDE3D7",
    drawer: "-24px 0 48px rgba(22, 48, 32, 0.18)",
    modal: "0 32px 64px rgba(22, 48, 32, 0.25)",
    focus: "0 0 0 3px rgba(48, 77, 48, 0.25)",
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
