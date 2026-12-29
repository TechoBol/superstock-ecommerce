import styled, { css } from "styled-components";
import { Info, CircleCheck, TriangleAlert, CircleAlert } from "lucide-react";

const TONES = {
  info: { icon: Info },
  success: { icon: CircleCheck },
  warning: { icon: TriangleAlert },
  danger: { icon: CircleAlert },
};

/**
 * Aviso en caja (fondo verde claro): "Cercado está dentro de nuestra zona de envío".
 * tone: info | success | warning | danger
 */
export function Notice({ tone = "info", icon, title, children, className, role }) {
  const Icon = icon ?? TONES[tone].icon;
  return (
    <NoticeBox $tone={tone} className={className} role={role ?? (tone === "danger" ? "alert" : undefined)}>
      <Icon size={20} aria-hidden="true" />
      <div>
        {title && <strong>{title} </strong>}
        {children}
      </div>
    </NoticeBox>
  );
}

const NoticeBox = styled.div`
  display: flex;
  gap: 0.75rem;
  padding: 1rem 1.125rem;
  border-radius: ${({ theme }) => theme.radii.lg};
  background: ${({ theme, $tone }) => ($tone === "danger" ? theme.colors.dangerBg : theme.colors.surface)};
  font-size: 0.9375rem;
  line-height: 1.55;
  color: ${({ theme, $tone }) => ($tone === "danger" ? theme.colors.danger : theme.colors.ink)};
  > svg { flex-shrink: 0; margin-top: 0.125rem; color: ${({ theme, $tone }) => ($tone === "danger" ? theme.colors.danger : theme.colors.primary)}; }
  strong { font-weight: 600; }
  a { font-weight: 600; }
`;

/**
 * Etiqueta píldora. tone:
 *  light (blanca, texto verde: "Más vendido") · dark ("-15%") · soft (verde claro)
 *  success · warning · info · muted (estados de pedido)
 */
const BADGE_TONES = {
  light: css`background: ${({ theme }) => theme.colors.bg}; color: ${({ theme }) => theme.colors.primary};`,
  onDark: css`background: ${({ theme }) => theme.colors.onDarkGlassHover}; color: ${({ theme }) => theme.colors.onDarkStrong};`, // sobre fondos oscuros (inkBg)
  dark: css`background: ${({ theme }) => theme.colors.inkBg}; color: ${({ theme }) => theme.colors.onPrimary};`,
  soft: css`background: ${({ theme }) => theme.colors.surface}; color: ${({ theme }) => theme.colors.primary};`,
  success: css`background: ${({ theme }) => theme.colors.primaryBg}; color: ${({ theme }) => theme.colors.onPrimary};`,
  info: css`background: ${({ theme }) => theme.colors.surface}; color: ${({ theme }) => theme.colors.ink};`,
  warning: css`background: ${({ theme }) => theme.colors.inkBg}; color: ${({ theme }) => theme.colors.onPrimary};`,
  muted: css`background: ${({ theme }) => theme.colors.surfaceAlt}; color: ${({ theme }) => theme.colors.textSecondary}; border: 1px solid ${({ theme }) => theme.colors.border};`,
};

export const Badge = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 0.375rem;
  padding: 0.3125rem 0.625rem;
  border-radius: ${({ theme }) => theme.radii.pill};
  font-size: 0.75rem;
  font-weight: 600;
  line-height: 1.2;
  white-space: nowrap;
  ${({ $tone = "light" }) => BADGE_TONES[$tone]}
`;

/** Estado vacío / error de página: ícono en círculo + título + texto + acciones. */
export function EmptyState({ icon: Icon, title, children, actions, compact }) {
  return (
    <EmptyBox $compact={compact}>
      {Icon && (
        <EmptyIcon>
          <Icon size={compact ? 28 : 36} strokeWidth={1.6} aria-hidden="true" />
        </EmptyIcon>
      )}
      <EmptyTitle $compact={compact}>{title}</EmptyTitle>
      {children && <EmptyText>{children}</EmptyText>}
      {actions && <EmptyActions>{actions}</EmptyActions>}
    </EmptyBox>
  );
}

const EmptyBox = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding: ${({ $compact }) => ($compact ? "2.5rem 1rem" : "4.5rem 1rem 1rem")};
`;
const EmptyIcon = styled.div`
  width: 5.5rem; height: 5.5rem;
  display: grid; place-items: center;
  border-radius: 50%;
  background: ${({ theme }) => theme.colors.surface};
  color: ${({ theme }) => theme.colors.primary};
`;
const EmptyTitle = styled.h1`
  margin-top: 1.5rem;
  font-size: ${({ $compact }) => ($compact ? "1.75rem" : "2.75rem")};
  font-weight: 700;
  letter-spacing: -0.04em;
  line-height: 1.1;
  ${({ theme }) => theme.media.mobile} { font-size: 1.875rem; }
`;
const EmptyText = styled.div`
  max-width: 32.5rem;
  margin-top: 0.875rem;
  font-size: 1.0625rem;
  line-height: 1.55;
  color: ${({ theme }) => theme.colors.textSecondary};
`;
const EmptyActions = styled.div`
  display: flex; flex-wrap: wrap; justify-content: center; gap: 0.75rem;
  margin-top: 1.75rem;
`;

export const Spinner = styled.div`
  width: ${({ $size = "1.5rem" }) => $size};
  height: ${({ $size = "1.5rem" }) => $size};
  border: 3px solid ${({ theme }) => theme.colors.surface};
  border-top-color: ${({ theme }) => theme.colors.primary};
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
  @keyframes spin { to { transform: rotate(360deg); } }
`;

export const Skeleton = styled.div`
  width: 100%;
  height: ${({ $h = "1rem" }) => $h};
  aspect-ratio: ${({ $ratio }) => $ratio ?? "auto"};
  border-radius: ${({ $radius, theme }) => $radius ?? theme.radii.sm};
  background: linear-gradient(90deg, ${({ theme }) => theme.colors.surface} 0%, ${({ theme }) => theme.colors.surfaceAlt} 50%, ${({ theme }) => theme.colors.surface} 100%);
  background-size: 200% 100%;
  animation: shimmer 1.2s ease-in-out infinite;
  @keyframes shimmer { from { background-position: 200% 0; } to { background-position: -200% 0; } }
`;

/** Bloque de carga centrado para páginas. */
export const PageLoader = () => (
  <LoaderBox role="status" aria-label="Cargando">
    <Spinner $size="2rem" />
  </LoaderBox>
);
const LoaderBox = styled.div`display: grid; place-items: center; min-height: 40vh;`;
