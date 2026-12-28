import { useEffect, useId, useRef, useState } from "react";
import styled from "styled-components";
import { Link, useNavigate } from "react-router-dom";
import { Search, Clock, Package } from "lucide-react";
import { suggest } from "@/services/catalogService";
import { useDebounce } from "@/hooks/useDebounce";
import { ROUTES } from "@/constants/routes";
import { formatBs } from "@/utils/format";

const norm = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

/** Resalta en negrita las palabras que el usuario escribió (sin importar tildes ni mayúsculas). */
function Highlight({ text, query }) {
  const words = norm(query).split(/\s+/).filter(Boolean);
  if (!words.length) return text;
  const n = norm(text);
  const marks = new Array(text.length).fill(false);
  words.forEach((w) => {
    let i = n.indexOf(w);
    while (i >= 0) {
      for (let k = i; k < i + w.length; k += 1) marks[k] = true;
      i = n.indexOf(w, i + w.length);
    }
  });
  const parts = [];
  let start = 0;
  for (let i = 1; i <= text.length; i += 1) {
    if (i === text.length || marks[i] !== marks[start]) {
      const chunk = text.slice(start, i);
      parts.push(marks[start] ? <strong key={start}>{chunk}</strong> : chunk);
      start = i;
    }
  }
  return parts;
}

/** Buscador del encabezado con sugerencias al escribir (productos, marcas, búsquedas). */
export function SearchBox({ initial = "" }) {
  const [q, setQ] = useState(initial);
  const [open, setOpen] = useState(false);
  const [data, setData] = useState(null);
  const [active, setActive] = useState(-1); // producto resaltado con las flechas
  const debounced = useDebounce(q.trim(), 200);
  const navigate = useNavigate();
  const box = useRef(null);
  const panel = useRef(null);
  const listId = useId();

  useEffect(() => {
    if (!open) return;
    let alive = true;
    suggest(debounced)
      .then((res) => {
        if (!alive) return;
        setData(res);
        setActive(-1);
      })
      .catch(() => {});
    return () => { alive = false; };
  }, [debounced, open]);

  useEffect(() => {
    const onClick = (e) => !box.current?.contains(e.target) && setOpen(false);
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  // Mantiene visible el producto elegido con las flechas
  useEffect(() => {
    if (active < 0) return;
    panel.current?.querySelector(`[data-index="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [active]);

  const go = (to) => {
    setOpen(false);
    navigate(to);
  };

  const products = data?.products ?? [];

  const submit = (e) => {
    e.preventDefault();
    if (active >= 0 && products[active]) go(ROUTES.product(products[active].slug));
    else if (q.trim()) go(ROUTES.search(q.trim()));
  };

  const onKeyDown = (e) => {
    if (e.key === "Escape") setOpen(false);
    if (!products.length) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setOpen(true);
      setActive((i) => (i + 1) % products.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => (i <= 0 ? products.length - 1 : i - 1));
    }
  };

  const hasQuery = Boolean(debounced);
  const more = data ? data.total - products.length : 0;

  return (
    <Wrap ref={box} role="search" onSubmit={submit} $open={open}>
      <Search size={16} aria-hidden="true" />
      <label htmlFor={`${listId}-input`} className="sr-only">Buscar productos</label>
      <input
        id={`${listId}-input`}
        type="search"
        placeholder="Buscar productos, marcas o códigos"
        autoComplete="off"
        value={q}
        onChange={(e) => { setQ(e.target.value); setOpen(true); }}
        onFocus={() => setOpen(true)}
        onKeyDown={onKeyDown}
        aria-expanded={open}
        aria-controls={listId}
        aria-activedescendant={active >= 0 ? `${listId}-p${active}` : undefined}
      />
      {open && data && (data.terms.length > 0 || products.length > 0 || data.categories.length > 0 || hasQuery) && (
        <Panel id={listId} ref={panel} aria-label="Sugerencias de búsqueda">
          <Scroll>
            {products.length > 0 && (
              <>
                <GroupTitle>Productos</GroupTitle>
                {products.map((p, i) => (
                  <ProductRow
                    key={p.slug}
                    id={`${listId}-p${i}`}
                    data-index={i}
                    to={ROUTES.product(p.slug)}
                    onClick={() => setOpen(false)}
                    onMouseEnter={() => setActive(i)}
                    $active={i === active}
                  >
                    <Thumb>{p.image ? <img src={p.image} alt="" loading="lazy" /> : <Package size={18} aria-hidden="true" />}</Thumb>
                    <Info>
                      <b><Highlight text={p.name} query={debounced} /></b>
                      {p.eyebrow && <small>{p.eyebrow}</small>}
                    </Info>
                    <Aside>
                      <span>{formatBs(p.price)}</span>
                      <Stock $out={p.stock <= 0}>{p.stock > 0 ? `${p.stock} disp.` : "Agotado"}</Stock>
                    </Aside>
                  </ProductRow>
                ))}
              </>
            )}

            {data.categories.length > 0 && (
              <>
                {products.length > 0 && <Line />}
                <GroupTitle>Marcas</GroupTitle>
                {data.categories.map((c) => (
                  <CategoryRow key={c.slug} to={ROUTES.category(c.slug)} onClick={() => setOpen(false)}>
                    {c.name}
                    <span>{c.count} {c.count === 1 ? "producto" : "productos"} ›</span>
                  </CategoryRow>
                ))}
              </>
            )}

            {data.terms.length > 0 && (
              <>
                {(products.length > 0 || data.categories.length > 0) && <Line />}
                <GroupTitle>{hasQuery ? "Búsquedas" : "Búsquedas populares"}</GroupTitle>
                {data.terms.map((t) => (
                  <Term key={t} to={ROUTES.search(t)} onClick={() => setOpen(false)}>
                    {hasQuery ? <Search size={15} aria-hidden="true" /> : <Clock size={15} aria-hidden="true" />}
                    <span><Highlight text={t} query={debounced} /></span>
                  </Term>
                ))}
              </>
            )}

            {hasQuery && data.total === 0 && <NoMatch>Sin coincidencias. Presiona Enter para buscar igual.</NoMatch>}
          </Scroll>

          {hasQuery && data.total > 0 && (
            <AllResults type="button" onClick={() => go(ROUTES.search(debounced))}>
              {more > 0 ? `Ver los ${data.total} resultados para “${debounced}”` : `Ver resultados para “${debounced}”`}
            </AllResults>
          )}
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
  flex: 0 1 17rem;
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
  display: flex;
  flex-direction: column;
  width: 32rem;
  max-width: calc(100vw - 2rem);
  /* Nunca más alto que la pantalla: el contenido hace scroll por dentro */
  max-height: min(34rem, calc(100vh - 7rem));
  border-radius: 1.25rem;
  background: ${({ theme }) => theme.colors.white};
  box-shadow: ${({ theme }) => theme.shadows.popover};
  overflow: hidden;
  ${({ theme }) => theme.media.tablet} { left: 0; right: auto; width: 100%; max-height: calc(100vh - 9rem); }
`;
const Scroll = styled.div`
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
  padding: 0.5rem;
`;
const GroupTitle = styled.div`
  padding: 0.5rem 0.75rem 0.25rem;
  font-size: 0.6875rem;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.colors.textSecondary};
`;
const rowBase = `
  display: flex;
  align-items: center;
  gap: 0.75rem;
  min-height: 2.5rem;
  padding: 0 0.75rem;
  border-radius: 0.75rem;
  font-size: 0.875rem;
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
  font-weight: 600;
  color: ${({ theme }) => theme.colors.ink};
  span { font-size: 0.8125rem; font-weight: 500; color: ${({ theme }) => theme.colors.textSecondary}; }
  &:hover { background: ${({ theme }) => theme.colors.surfaceAlt}; color: ${({ theme }) => theme.colors.ink}; }
`;
const ProductRow = styled(Link)`
  ${rowBase}
  padding: 0.375rem 0.75rem;
  color: ${({ theme }) => theme.colors.ink};
  background: ${({ theme, $active }) => ($active ? theme.colors.surfaceAlt : "transparent")};
  &:hover { color: ${({ theme }) => theme.colors.ink}; }
`;
const Thumb = styled.span`
  flex: 0 0 2.75rem;
  width: 2.75rem;
  height: 2.75rem;
  display: grid;
  place-items: center;
  overflow: hidden;
  border-radius: 0.625rem;
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.white};
  color: ${({ theme }) => theme.colors.textSecondary};
  img { width: 100%; height: 100%; object-fit: contain; }
`;
const Info = styled.span`
  flex: 1;
  min-width: 0;
  b {
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
    font-size: 0.8125rem;
    font-weight: 500;
    line-height: 1.3;
  }
  strong { font-weight: 700; }
  small {
    display: block;
    margin-top: 0.125rem;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
    font-size: 0.6875rem;
    color: ${({ theme }) => theme.colors.textSecondary};
  }
`;
const Aside = styled.span`
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 0.125rem;
  font-size: 0.8125rem;
  font-weight: 600;
  white-space: nowrap;
`;
const Stock = styled.small`
  font-size: 0.6875rem;
  font-weight: 500;
  color: ${({ theme, $out }) => ($out ? theme.colors.danger : theme.colors.textSecondary)};
`;
const Line = styled.div`margin: 0.375rem 0.5rem; height: 1px; background: ${({ theme }) => theme.colors.border};`;
const AllResults = styled.button`
  flex-shrink: 0;
  min-height: 2.75rem;
  border: 0;
  border-top: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.white};
  font-size: 0.875rem;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.primary};
  cursor: pointer;
  &:hover { background: ${({ theme }) => theme.colors.surfaceAlt}; }
`;
const NoMatch = styled.p`padding: 0.75rem; font-size: 0.875rem; color: ${({ theme }) => theme.colors.textSecondary};`;
