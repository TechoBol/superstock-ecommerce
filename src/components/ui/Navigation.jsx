import { Fragment } from "react";
import styled, { css } from "styled-components";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight } from "lucide-react";

/** Ruta: Inicio › Herramientas › Taladro. items = [{ label, to? }] (el último sin "to"). */
export function Breadcrumbs({ items }) {
  return (
    <Crumbs aria-label="Ruta">
      {items.map((item, i) => (
        <Fragment key={item.label}>
          {i > 0 && <Sep aria-hidden="true">›</Sep>}
          {item.to ? <Link to={item.to}>{item.label}</Link> : <Current aria-current="page">{item.label}</Current>}
        </Fragment>
      ))}
    </Crumbs>
  );
}

const Crumbs = styled.nav`
  font-size: 0.875rem;
  color: ${({ theme }) => theme.colors.textSecondary};
  a { color: ${({ theme }) => theme.colors.textSecondary}; }
  a:hover { color: ${({ theme }) => theme.colors.ink}; }
`;
const Sep = styled.span`margin: 0 0.375rem;`;
const Current = styled.span`color: ${({ theme }) => theme.colors.ink}; font-weight: 500;`;

/** Números de página: ‹ 1 2 3 … 12 › */
export function Pagination({ page, pageCount, onChange }) {
  if (pageCount <= 1) return null;
  const pages = pageWindow(page, pageCount);
  return (
    <PageNav aria-label="Paginación">
      <PageBtn aria-label="Página anterior" disabled={page === 1} onClick={() => onChange(page - 1)}>
        <ChevronLeft size={18} aria-hidden="true" />
      </PageBtn>
      {pages.map((p, i) =>
        p === "…" ? (
          <Ellipsis key={`e${i}`} aria-hidden="true">…</Ellipsis>
        ) : (
          <PageBtn key={p} $active={p === page} aria-current={p === page ? "page" : undefined} onClick={() => onChange(p)}>
            {p}
          </PageBtn>
        ),
      )}
      <PageBtn aria-label="Página siguiente" disabled={page === pageCount} onClick={() => onChange(page + 1)}>
        <ChevronRight size={18} aria-hidden="true" />
      </PageBtn>
    </PageNav>
  );
}

const pageWindow = (page, count) => {
  if (count <= 6) return Array.from({ length: count }, (_, i) => i + 1);
  const set = new Set([1, count, page - 1, page, page + 1].filter((p) => p >= 1 && p <= count));
  if (page <= 3) [2, 3].forEach((p) => set.add(p));
  const sorted = [...set].sort((a, b) => a - b);
  return sorted.flatMap((p, i) => (i > 0 && p - sorted[i - 1] > 1 ? ["…", p] : [p]));
};

const PageNav = styled.nav`
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.625rem;
  margin-top: 3.5rem;
`;
const PageBtn = styled.button.attrs({ type: "button" })`
  width: 2.75rem; height: 2.75rem;
  display: grid; place-items: center;
  border: 0;
  border-radius: ${({ theme }) => theme.radii.pill};
  font-size: 0.9375rem;
  font-weight: 600;
  background: ${({ $active, theme }) => ($active ? theme.colors.primaryBg : theme.colors.surface)};
  color: ${({ $active, theme }) => ($active ? theme.colors.onPrimary : theme.colors.ink)};
  &:disabled { opacity: 0.45; }
`;
const Ellipsis = styled.span`width: 1.75rem; display: grid; place-items: center; color: ${({ theme }) => theme.colors.textSecondary};`;

/**
 * Píldoras de navegación/filtro: "Todo · 3 quemadores · 4 quemadores".
 * <Segmented label="Quemadores" options={[{value,label}]} value onChange />
 */
export function Segmented({ label, options, value, onChange, trailing }) {
  return (
    <SegmentRow aria-label={label}>
      {options.map((o) => (
        <Segment key={o.value} type="button" $active={o.value === value} aria-pressed={o.value === value} onClick={() => onChange(o.value)}>
          {o.label}
        </Segment>
      ))}
      {trailing && <SegmentTrailing>{trailing}</SegmentTrailing>}
    </SegmentRow>
  );
}

const SegmentRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.625rem;
`;
export const Segment = styled.button`
  height: 2.5rem;
  padding: 0 1.125rem;
  border: 1px solid ${({ $active, theme }) => ($active ? theme.colors.inkBg : theme.colors.sage)};
  border-radius: ${({ theme }) => theme.radii.pill};
  background: ${({ $active, theme }) => ($active ? theme.colors.inkBg : theme.colors.bg)};
  color: ${({ $active, theme }) => ($active ? theme.colors.onPrimary : theme.colors.ink)};
  font-size: 0.875rem;
  font-weight: 600;
  &:hover { border-color: ${({ theme }) => theme.colors.ink}; }
`;
const SegmentTrailing = styled.span`margin-left: auto; font-size: 0.875rem; color: ${({ theme }) => theme.colors.textSecondary};`;

/** Pestañas subrayadas: "Descripción y especificaciones · Reseñas" */
export function Tabs({ label, tabs, value, onChange }) {
  return (
    <TabList role="tablist" aria-label={label}>
      {tabs.map((t) => (
        <Tab key={t.value} role="tab" type="button" aria-selected={t.value === value} $active={t.value === value} onClick={() => onChange(t.value)}>
          {t.label}
        </Tab>
      ))}
    </TabList>
  );
}

const TabList = styled.div`
  display: flex;
  gap: 2rem;
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  overflow-x: auto;
  scrollbar-width: none;
  &::-webkit-scrollbar { display: none; }
  ${({ theme }) => theme.media.mobile} { gap: 1.25rem; button { font-size: 0.9375rem; white-space: nowrap; } }
`;
const Tab = styled.button`
  height: 3.25rem;
  padding: 0;
  margin-bottom: -1px;
  border: 0;
  border-bottom: 2px solid ${({ $active, theme }) => ($active ? theme.colors.primary : "transparent")};
  background: transparent;
  font-size: 1rem;
  font-weight: 600;
  white-space: nowrap;
  color: ${({ $active, theme }) => ($active ? theme.colors.ink : theme.colors.textMuted)};
`;

/** Chip quitable: "Envío a domicilio ×" */
export const Chip = styled.button.attrs({ type: "button" })`
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  height: 2.25rem;
  padding: 0 0.875rem;
  border: 0;
  border-radius: ${({ theme }) => theme.radii.pill};
  background: ${({ theme }) => theme.colors.surface};
  font-size: 0.875rem;
  font-weight: 500;
  ${({ $static }) => $static && css`cursor: default;`}
`;
