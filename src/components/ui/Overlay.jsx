import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import styled, { css, keyframes } from "styled-components";
import { X } from "lucide-react";

/**
 * Base de Drawer y Modal: fondo oscuro, Escape para cerrar, bloquea el scroll
 * y devuelve el foco al elemento que lo abrió.
 */
function useOverlay(open, onClose) {
  const panel = useRef(null);
  // onClose en un ref: si el padre pasa una función nueva en cada render (p. ej.
  // al escribir en un input), el efecto no se repite ni le roba el foco al input
  const closeRef = useRef(onClose);
  useEffect(() => {
    closeRef.current = onClose;
  }, [onClose]);
  useEffect(() => {
    if (!open) return undefined;
    const previous = document.activeElement;
    const onKey = (e) => e.key === "Escape" && closeRef.current?.();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    panel.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      previous?.focus?.();
    };
  }, [open]);
  return panel;
}

/** Panel lateral derecho (mini carrito, filtros en móvil, menú). */
export function Drawer({ open, onClose, label, side = "right", width = "27.5rem", children }) {
  const panel = useOverlay(open, onClose);
  if (!open) return null;
  return createPortal(
    <>
      <Backdrop onClick={onClose} />
      <DrawerPanel ref={panel} role="dialog" aria-modal="true" aria-label={label} tabIndex={-1} $side={side} $width={width}>
        {children}
      </DrawerPanel>
    </>,
    document.body,
  );
}

/** Ventana centrada (ampliar foto, confirmar acciones). */
export function Modal({ open, onClose, label, width = "35rem", children }) {
  const panel = useOverlay(open, onClose);
  if (!open) return null;
  return createPortal(
    <>
      <Backdrop onClick={onClose} />
      <ModalPanel ref={panel} role="dialog" aria-modal="true" aria-label={label} tabIndex={-1} $width={width}>
        {children}
      </ModalPanel>
    </>,
    document.body,
  );
}

export function CloseButton({ onClick, label = "Cerrar" }) {
  return (
    <Close type="button" aria-label={label} onClick={onClick}>
      <X size={20} aria-hidden="true" />
    </Close>
  );
}

const fade = keyframes`from { opacity: 0; } to { opacity: 1; }`;
const slideRight = keyframes`from { transform: translateX(100%); } to { transform: none; }`;
const slideLeft = keyframes`from { transform: translateX(-100%); } to { transform: none; }`;
const pop = keyframes`from { opacity: 0; transform: translate(-50%, -46%) scale(0.98); } to { opacity: 1; transform: translate(-50%, -50%); }`;

const Backdrop = styled.div`
  position: fixed;
  inset: 0;
  z-index: 50;
  background: ${({ theme }) => theme.colors.overlay};
  animation: ${fade} 0.15s ease;
`;

const DrawerPanel = styled.div`
  position: fixed;
  top: 0;
  bottom: 0;
  ${({ $side }) => ($side === "left" ? css`left: 0;` : css`right: 0;`)}
  z-index: 51;
  width: ${({ $width }) => $width};
  max-width: 100%;
  display: flex;
  flex-direction: column;
  overflow-y: auto;
  background: ${({ theme }) => theme.colors.white};
  box-shadow: ${({ theme }) => theme.shadows.drawer};
  animation: ${({ $side }) => ($side === "left" ? slideLeft : slideRight)} 0.22s ease;
  &:focus { outline: none; }
`;

const ModalPanel = styled.div`
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  z-index: 51;
  width: min(${({ $width }) => $width}, calc(100vw - 2rem));
  max-height: calc(100vh - 2rem);
  overflow-y: auto;
  border-radius: ${({ theme }) => theme.radii["2xl"]};
  background: ${({ theme }) => theme.colors.white};
  box-shadow: ${({ theme }) => theme.shadows.modal};
  animation: ${pop} 0.18s ease;
  &:focus { outline: none; }
`;

const Close = styled.button`
  flex-shrink: 0;
  width: 2.75rem;
  height: 2.75rem;
  display: grid;
  place-items: center;
  border: 0;
  border-radius: ${({ theme }) => theme.radii.pill};
  background: ${({ theme }) => theme.colors.surfaceAlt};
  color: ${({ theme }) => theme.colors.ink};
  &:hover { background: ${({ theme }) => theme.colors.surface}; }
`;

export const OverlayHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 1.375rem 1.5rem;
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  font-size: 1.0625rem;
  font-weight: 700;
`;
