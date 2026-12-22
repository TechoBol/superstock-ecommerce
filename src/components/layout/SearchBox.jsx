import { useEffect, useId, useRef, useState } from "react";
import styled from "styled-components";
import { Link, useNavigate } from "react-router-dom";
import { Search, Clock } from "lucide-react";
import { suggest } from "@/services/catalogService";
import { useDebounce } from "@/hooks/useDebounce";
import { Picture } from "@/components/ui/Picture";
import { ROUTES } from "@/constants/routes";
import { formatBs } from "@/utils/format";

/** Resalta en negrita la parte que el usuario escribió: <strong>bom</strong>ba */
function Highlight({ text, query }) {
  const i = text.toLowerCase().indexOf(query.toLowerCase());
  if (!query || i < 0) return text;
  return (
    <>
      {text.slice(0, i)}
      <strong>{text.slice(i, i + query.length)}</strong>
      {text.slice(i + query.length)}
    </>
  );
}

/** Buscador del encabezado con sugerencias al escribir (búsquedas, categoría, productos). */
export function SearchBox({ initial = "" }) {
  const [q, setQ] = useState(initial);
  const [open, setOpen] = useState(false);
  const [data, setData] = useState(null);
  const debounced = useDebounce(q.trim(), 200);
  const navigate = useNavigate();
  const box = useRef(null);
  const listId = useId();

  useEffect(() => {
    if (!open) return;
    let alive = true;
    suggest(debounced).then((res) => alive && setData(res)).catch(() => {});
    return () => { alive = false; };
  }, [debounced, open]);

  useEffect(() => {
    const onClick = (e) => !box.current?.contains(e.target) && setOpen(false);
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const go = (to) => {
    setOpen(false);
    navigate(to);
  };

  const submit = (e) => {
    e.preventDefault();
    if (q.trim()) go(ROUTES.search(q.trim()));
  };

  const hasQuery = Boolean(debounced);

  return (
    <Wrap ref={box} role="search" onSubmit={submit} $open={open}>
      <Search size={16} aria-hidden="true" />
      <label htmlFor={`${listId}-input`} className="sr-only">Buscar productos</label>
      <input
        id={`${listId}-input`}
        type="search"
        placeholder="Buscar productos"
        autoComplete="off"
        value={q}
        onChange={(e) => { setQ(e.target.value); setOpen(true); }}
        onFocus={() => setOpen(true)}
        onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
        aria-expanded={open}
        aria-controls={listId}
      />
      {open && data && (
        <Panel id={listId} aria-label="Sugerencias de búsqueda">
          {data.terms.length > 0 && (
            <>
              <GroupTitle>{hasQuery ? "Búsquedas" : "Búsquedas populares"}</GroupTitle>
              {data.terms.map((t) => (
                <Term key={t} to={ROUTES.search(t)} onClick={() => setOpen(false)}>
                  {hasQuery ? <Search size={16} aria-hidden="true" /> : <Clock size={16} aria-hidden="true" />}
                  <span><Highlight text={t} query={debounced} /></span>
                </Term>
              ))}
            </>
          )}
          {data.categories.length > 0 && (
            <>
              <Line />
              <GroupTitle>Categoría</GroupTitle>
              {data.categories.map((c) => (
                <CategoryRow key={c.slug} to={ROUTES.category(c.slug)} onClick={() => setOpen(false)}>
                  {c.name}
                  <span>{c.count} productos ›</span>
                </CategoryRow>
              ))}
            </>
          )}
          {data.products.length > 0 && (
            <>
              <Line />
              <GroupTitle>Productos</GroupTitle>
              {data.products.map((p) => (
                <ProductRow key={p.slug} to={ROUTES.product(p.slug)} onClick={() => setOpen(false)}>
                  <Thumb><Picture src={p.image} label={p.type} radius="sm" /></Thumb>
                  <span>
                    <b>{p.name}</b>
                    <small>{formatBs(p.price)}{p.oldPrice ? ` · antes ${formatBs(p.oldPrice)}` : ""}</small>
                  </span>
                </ProductRow>
              ))}
              <AllResults type="button" onClick={() => go(ROUTES.search(debounced))}>
                Ver los {data.total} resultados para “{debounced}”
              </AllResults>
            </>
          )}
          {hasQuery && data.total === 0 && <NoMatch>Sin coincidencias. Presiona Enter para buscar igual.</NoMatch>}
        </Panel>
      )}
    </Wrap>
  );
}

const Wrap = styled.form`
  position: relative;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  height: 2.5rem;
  padding: 0 0.875rem;
  flex: 0 1 15rem;
  min-width: 7.5rem;
  border-radius: ${({ theme }) => theme.radii.pill};
  background: ${({ theme, $open }) => ($open ? theme.colors.white : theme.colors.surface)};
  outline: ${({ theme, $open }) => ($open ? `2px solid ${theme.colors.primary}` : "none")};
  > svg { flex-shrink: 0; color: ${({ theme }) => theme.colors.primary}; }
  input {
    width: 100%;
    border: 0;
    background: transparent;
    outline: none;
    font-size: 0.875rem;
  }
  ${({ theme }) => theme.media.tablet} { flex: 1 1 100%; order: 3; }
`;
const Panel = styled.div`
  position: absolute;
  top: calc(100% + 0.75rem);
  right: 0;
  z-index: 30;
  width: 28.75rem;
  max-width: calc(100vw - 2rem);
  padding: 0.625rem;
  border-radius: 1.25rem;
  background: ${({ theme }) => theme.colors.white};
  box-shadow: ${({ theme }) => theme.shadows.popover};
  ${({ theme }) => theme.media.tablet} { left: 0; right: auto; width: 100%; }
`;
const GroupTitle = styled.div`
  padding: 0.5rem 1rem 0.25rem;
  font-size: 0.75rem;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.colors.textSecondary};
`;
const rowBase = `
  display: flex;
  align-items: center;
  gap: 0.75rem;
  min-height: 2.75rem;
  padding: 0 1rem;
  border-radius: 0.75rem;
  font-size: 0.9375rem;
`;
const Term = styled(Link)`
  ${rowBase}
  color: ${({ theme }) => theme.colors.ink};
  svg { color: ${({ theme }) => theme.colors.textSecondary}; flex-shrink: 0; }
  strong { font-weight: 700; }
  &:hover { background: ${({ theme }) => theme.colors.surfaceAlt}; color: ${({ theme }) => theme.colors.ink}; }
`;
const CategoryRow = styled(Link)`
  ${rowBase}
  justify-content: space-between;
  background: ${({ theme }) => theme.colors.surfaceAlt};
  font-weight: 600;
  color: ${({ theme }) => theme.colors.ink};
  span { font-size: 0.8125rem; font-weight: 500; color: ${({ theme }) => theme.colors.textSecondary}; }
  & + & { margin-top: 0.25rem; }
`;
const ProductRow = styled(Link)`
  ${rowBase}
  padding: 0.5rem 1rem;
  color: ${({ theme }) => theme.colors.ink};
  > span { flex: 1; min-width: 0; }
  b { display: block; font-size: 0.875rem; font-weight: 600; }
  small { display: block; font-size: 0.8125rem; color: ${({ theme }) => theme.colors.textSecondary}; }
  &:hover { background: ${({ theme }) => theme.colors.surfaceAlt}; color: ${({ theme }) => theme.colors.ink}; }
`;
const Thumb = styled.span`flex-shrink: 0; width: 3rem; font-size: 0.625rem;`;
const Line = styled.div`margin: 0.375rem 0; height: 1px; background: ${({ theme }) => theme.colors.border};`;
const AllResults = styled.button`
  width: 100%;
  min-height: 2.75rem;
  margin-top: 0.375rem;
  border: 0;
  border-radius: 0.75rem;
  background: transparent;
  font-size: 0.875rem;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.primary};
  &:hover { background: ${({ theme }) => theme.colors.surfaceAlt}; }
`;
const NoMatch = styled.p`padding: 0.75rem 1rem; font-size: 0.875rem; color: ${({ theme }) => theme.colors.textSecondary};`;
