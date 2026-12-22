import styled from "styled-components";
import { Modal, CloseButton } from "@/components/ui/Overlay";
import { useUiStore } from "@/stores/uiStore";
import { ZonePicker } from "./ZonePicker";

/** Ventana de zona de entrega (se abre desde la barra superior, el producto o el carrito). */
export function ZoneModal() {
  const open = useUiStore((s) => s.zonePicker);
  const close = useUiStore((s) => s.closeZonePicker);
  return (
    <Modal open={open} onClose={close} label="Elegir zona de entrega" width="32.5rem">
      <CloseWrap><CloseButton onClick={close} /></CloseWrap>
      <ZonePicker onDone={close} />
    </Modal>
  );
}

const CloseWrap = styled.div`position: absolute; top: 1.5rem; right: 1.5rem;`;
