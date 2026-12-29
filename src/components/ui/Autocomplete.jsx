import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import styled, { css } from "styled-components";
import { Check, ChevronDown } from "lucide-react";

/**
 * Lista con buscador (mismo comportamiento que el AutocompleteSelect del panel):
 * al enfocarlo se abre, se escribe para filtrar y se elige con clic o teclado
 * (↑ ↓ Enter Esc). La lista flota encima de todo (portal) y se da vuelta hacia
 * arriba si no hay espacio abajo.
 *
 * options: [{ value, label }] · onChange(value) · variant: "field" | "pill"
 */
const norm = (s) => String(s ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const MAX_LIST = 288; // px (18rem)

export function Autocomplete({
  options,
  value,
  onChange,
  variant = "field",
  placeholder = "Buscar…",
  disabled = false,
  invalid,
  id: idProp,
  className,
  ...aria // aria-label, aria-describedby, aria-invalid, name… van al input
}) {
  const autoId = useId();
  const id = idProp ?? autoId;
  const listId = `${id}-list`;
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [pos, setPos] = useState(null);
  const wrapRef = useRef(null);
  const inputRef = useRef(null);
  const listRef = useRef(null);

  const selected = options.find((o) => String(o.value) === String(value)) ?? null;
  const filtered = useMemo(() => {
    const q = norm(query.trim());
    return q ? options.filter((o) => norm(o.label).includes(q)) : options;
  }, [options, query]);

  const place = useCallback(() => {
    const r = wrapRef.current?.getBoundingClientRect();
    if (!r) return;
    const below = window.innerHeight - r.bottom;
    const up = below < Math.min(MAX_LIST, 220) && r.top > below;
    setPos({ left: r.left, width: Math.max(r.width, 200), top: up ? undefined : r.bottom + 6, bottom: up ? window.innerHeight - r.top + 6 : undefined });
  }, []);

  const show = () => {
    if (disabled || open) return;
    place();
    setQuery("");
    setActive(Math.max(0, options.findIndex((o) => String(o.value) === String(value))));
    setOpen(true);
  };
  const close = () => {
    setOpen(false);
    setQuery("");
  };
  const pick = (o) => {
    if (!o) return;
    if (String(o.value) !== String(value)) onChange?.(o.value);
    close();
  };

  // Seguir al campo si la página se mueve; cerrar al tocar fuera
  useLayoutEffect(() => {
    if (!open) return undefined;
    const onMove = () => place();
    const onDown = (e) => {
      if (!wrapRef.current?.contains(e.target) && !listRef.current?.contains(e.target)) close();
    };
    window.addEventListener("resize", onMove);
    window.addEventListener("scroll", onMove, true);
    document.addEventListener("mousedown", onDown);
    return () => {
      window.removeEventListener("resize", onMove);
      window.removeEventListener("scroll", onMove, true);
      document.removeEventListener("mousedown", onDown);
    };
  }, [open, place]);

  // Mantener visible la opción activa
  useEffect(() => {
    if (open) listRef.current?.querySelector(`[data-index="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [active, open]);

  const onKeyDown = (e) => {
    if (!open && ["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) {
      e.preventDefault();
      show();
      return;
    }
    if (!open) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i) => Math.min(filtered.length - 1, i + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => Math.max(0, i - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      pick(filtered[active]);
    } else if (e.key === "Escape") {
      e.preventDefault();
      close();
    } else if (e.key === "Tab") {
      close();
    }
  };

  const label = selected?.label ?? "";
  const pillWidth = variant === "pill" ? `${Math.max(8, Math.max(...options.map((o) => o.label.length))) + 5}ch` : undefined;

  return (
    <Wrap ref={wrapRef} $variant={variant} className={className} style={pillWidth ? { width: pillWidth } : undefined}>
      <Field
        ref={inputRef}
        id={id}
        role="combobox"
        aria-expanded={open}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={open && filtered[active] ? `${id}-opt-${active}` : undefined}
        autoComplete="off"
        spellCheck={false}
        $variant={variant}
        $invalid={invalid ?? aria["aria-invalid"]}
        value={open ? query : label}
        placeholder={open ? label || placeholder : placeholder}
        readOnly={!open}
        disabled={disabled}
        onFocus={show}
        onClick={show}
        onChange={(e) => {
          setQuery(e.target.value);
          setActive(0);
        }}
        onKeyDown={onKeyDown}
        {...aria}
      />
      <Chevron size={variant === "pill" ? 16 : 18} aria-hidden="true" $open={open} />
      {open &&
        pos &&
        createPortal(
          <List ref={listRef} id={listId} role="listbox" style={pos} onMouseDown={(e) => e.preventDefault()}>
            {!filtered.length && <Empty>Sin resultados</Empty>}
            {filtered.map((o, i) => {
              const isSelected = String(o.value) === String(value);
              return (
                <Option
                  key={o.value}
                  id={`${id}-opt-${i}`}
                  data-index={i}
                  role="option"
                  aria-selected={isSelected}
                  $active={i === active}
                  onMouseEnter={() => setActive(i)}
                  onClick={() => pick(o)}
                >
                  <span>{o.label}</span>
                  {isSelected && <Check size={16} aria-hidden="true" />}
                </Option>
              );
            })}
          </List>,
          document.body,
        )}
    </Wrap>
  );
}

const Wrap = styled.div`
  position: relative;
  width: ${({ $variant }) => ($variant === "pill" ? "auto" : "100%")};
  max-width: 100%;
`;

const Field = styled.input`
  width: 100%;
  font-weight: 500;
  color: ${({ theme }) => theme.colors.ink};
  background: ${({ theme }) => theme.colors.bg};
  cursor: pointer;
  text-overflow: ellipsis;
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
  &:not([readonly]) { cursor: text; }
  &::placeholder { color: ${({ theme }) => theme.colors.textMuted}; font-weight: 400; }
  &:focus { outline: none; border-color: ${({ theme }) => theme.colors.primary}; box-shadow: ${({ theme }) => theme.shadows.focus}; }
  &:disabled { background: ${({ theme }) => theme.colors.surfaceAlt}; color: ${({ theme }) => theme.colors.textSecondary}; cursor: not-allowed; }
  ${({ $variant, $invalid, theme }) =>
    $variant === "pill"
      ? css`
          height: 2.75rem;
          padding: 0 2.25rem 0 0.875rem;
          border: 1px solid ${theme.colors.sage};
          border-radius: ${theme.radii.pill};
          font-size: 0.9375rem;
        `
      : css`
          height: 3rem;
          padding: 0 2.5rem 0 0.875rem;
          border: 1px solid ${$invalid ? theme.colors.danger : theme.colors.sage};
          border-radius: ${theme.radii.sm};
          font-size: 0.9375rem;
        `}
`;

const Chevron = styled(ChevronDown)`
  position: absolute;
  right: 0.875rem;
  top: 50%;
  transform: translateY(-50%) rotate(${({ $open }) => ($open ? "180deg" : "0deg")});
  transition: transform 0.15s ease;
  pointer-events: none;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

const List = styled.ul`
  position: fixed;
  z-index: 1000;
  max-height: ${MAX_LIST}px;
  overflow-y: auto;
  margin: 0;
  padding: 0.375rem;
  list-style: none;
  border-radius: ${({ theme }) => theme.radii.md};
  background: ${({ theme }) => theme.colors.bg};
  box-shadow: ${({ theme }) => theme.shadows.popover};
`;

const Option = styled.li`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 0.625rem 0.75rem;
  border-radius: ${({ theme }) => theme.radii.sm};
  font-size: 0.9375rem;
  color: ${({ theme }) => theme.colors.ink};
  cursor: pointer;
  background: ${({ $active, theme }) => ($active ? theme.colors.surface : "transparent")};
  &[aria-selected="true"] { font-weight: 600; }
  svg { flex-shrink: 0; color: ${({ theme }) => theme.colors.primary}; }
`;

const Empty = styled.li`
  padding: 0.75rem;
  font-size: 0.875rem;
  color: ${({ theme }) => theme.colors.textMuted};
`;
