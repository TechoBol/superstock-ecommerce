import styled from "styled-components";
import { Modal, CloseButton } from "@/components/ui/Overlay";
import { useUiStore } from "@/stores/uiStore";
import { BranchPicker } from "./BranchPicker";

/** Ventana para cambiar de sucursal (barra superior, producto, carrito, envíos). */
export function BranchModal() {
  const open = useUiStore((s) => s.branchPicker);
  const close = useUiStore((s) => s.closeBranchPicker);
  return (
    <Modal open={open} onClose={close} label="Elegir sucursal" width="32.5rem">
      <CloseWrap><CloseButton onClick={close} /></CloseWrap>
      {open && <BranchPicker onDone={close} />}
    </Modal>
  );
}

const CloseWrap = styled.div`position: absolute; top: 1.5rem; right: 1.5rem;`;
