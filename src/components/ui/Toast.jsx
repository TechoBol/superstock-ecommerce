import { useEffect } from "react";
import styled, { keyframes } from "styled-components";
import { CircleCheck, CircleAlert } from "lucide-react";
import { useUiStore } from "@/stores/uiStore";

/** Aviso flotante abajo al centro. Se dispara con notify("…") desde cualquier lado. */
export function Toast() {
  const toast = useUiStore((s) => s.toast);
  const hide = useUiStore((s) => s.hideToast);

  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(hide, 3200);
    return () => clearTimeout(t);
  }, [toast, hide]);

  return (
    <Live aria-live="polite">
      {toast && (
        <Pill key={toast.id} $tone={toast.tone}>
          {toast.tone === "danger" ? <CircleAlert size={18} aria-hidden="true" /> : <CircleCheck size={18} aria-hidden="true" />}
          {toast.message}
        </Pill>
      )}
    </Live>
  );
}

const rise = keyframes`from { opacity: 0; transform: translateY(0.75rem); } to { opacity: 1; transform: none; }`;

const Live = styled.div`
  position: fixed;
  left: 50%;
  bottom: 1.5rem;
  transform: translateX(-50%);
  z-index: 60;
  width: max-content;
  max-width: calc(100vw - 2rem);
`;
const Pill = styled.div`
  display: flex;
  align-items: center;
  gap: 0.625rem;
  padding: 0.875rem 1.25rem;
  border-radius: ${({ theme }) => theme.radii.pill};
  background: ${({ theme, $tone }) => ($tone === "danger" ? theme.colors.danger : theme.colors.inkBg)};
  color: ${({ theme }) => theme.colors.onPrimary};
  font-size: 0.9375rem;
  font-weight: 500;
  box-shadow: ${({ theme }) => theme.shadows.modal};
  animation: ${rise} 0.2s ease;
`;
