import { useEffect, useRef, useState } from "react";
import styled from "styled-components";
import { Share2, Link2, MessageCircle, ThumbsUp } from "lucide-react";
import { notify } from "@/stores/uiStore";
import { useStoreInfo } from "@/hooks/useStoreInfo";
import { ROUTES } from "@/constants/routes";
import { formatBs } from "@/utils/format";

/**
 * Compartir un producto: nombre, precio y enlace.
 * En el celular abre el menú de compartir del sistema (WhatsApp, Messenger…);
 * en la computadora, un menú con WhatsApp, Facebook y "Copiar enlace".
 */
export function ShareButton({ product, price }) {
  const { name: storeName } = useStoreInfo();
  const [open, setOpen] = useState(false);
  const box = useRef(null);

  const url = `${window.location.origin}${ROUTES.product(product.slug)}`;
  const text = `${product.name} — ${formatBs(price ?? product.price)} en ${storeName || "SuperStock"}`;

  // Cerrar el menú al hacer clic afuera o con Escape
  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => !box.current?.contains(e.target) && setOpen(false);
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const copy = async () => {
    setOpen(false);
    try {
      await navigator.clipboard.writeText(`${text}\n${url}`);
      notify("Enlace copiado: pégalo donde quieras");
    } catch {
      window.prompt("Copia el enlace del producto:", url);
    }
  };

  const onClick = async () => {
    // Celulares (y algunos navegadores de escritorio): menú nativo
    const mobile = window.matchMedia?.("(pointer: coarse)").matches;
    if (navigator.share && mobile) {
      try {
        await navigator.share({ title: product.name, text, url });
      } catch {
        /* cerró el menú: nada que hacer */
      }
      return;
    }
    setOpen((o) => !o);
  };

  const waUrl = `https://wa.me/?text=${encodeURIComponent(`${text}\n${url}`)}`;
  const fbUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`;

  return (
    <Wrap ref={box}>
      <Bordered type="button" aria-label={`Compartir ${product.name}`} aria-haspopup="menu" aria-expanded={open} onClick={onClick}>
        <Share2 size={20} strokeWidth={1.8} aria-hidden="true" />
      </Bordered>
      {open && (
        <Menu role="menu" aria-label="Compartir">
          <a role="menuitem" href={waUrl} target="_blank" rel="noreferrer" onClick={() => setOpen(false)}>
            <MessageCircle size={18} aria-hidden="true" /> WhatsApp
          </a>
          <a role="menuitem" href={fbUrl} target="_blank" rel="noreferrer" onClick={() => setOpen(false)}>
            <ThumbsUp size={18} aria-hidden="true" /> Facebook
          </a>
          <button role="menuitem" type="button" onClick={copy}>
            <Link2 size={18} aria-hidden="true" /> Copiar enlace
          </button>
        </Menu>
      )}
    </Wrap>
  );
}

const Wrap = styled.div`
  position: relative;
  flex-shrink: 0;
`;

const Bordered = styled.button`
  width: 3.25rem;
  height: 3.25rem;
  display: grid;
  place-items: center;
  border: 1px solid ${({ theme }) => theme.colors.sage};
  border-radius: 50%;
  background: ${({ theme }) => theme.colors.white};
  color: ${({ theme }) => theme.colors.ink};
  cursor: pointer;
  &:hover, &[aria-expanded="true"] { border-color: ${({ theme }) => theme.colors.primary}; }
`;

const Menu = styled.div`
  position: absolute;
  right: 0;
  bottom: calc(100% + 0.5rem);
  z-index: 30;
  min-width: 12rem;
  padding: 0.375rem;
  border-radius: ${({ theme }) => theme.radii.lg};
  background: ${({ theme }) => theme.colors.white};
  box-shadow: ${({ theme }) => theme.shadows.popover};
  a, button {
    display: flex;
    align-items: center;
    gap: 0.625rem;
    width: 100%;
    padding: 0.625rem 0.75rem;
    border: 0;
    border-radius: ${({ theme }) => theme.radii.sm};
    background: none;
    font: inherit;
    font-size: 0.9375rem;
    font-weight: 500;
    text-align: left;
    text-decoration: none;
    color: ${({ theme }) => theme.colors.ink};
    cursor: pointer;
    svg { color: ${({ theme }) => theme.colors.primary}; }
    &:hover, &:focus-visible { background: ${({ theme }) => theme.colors.surface}; outline: none; }
  }
`;
