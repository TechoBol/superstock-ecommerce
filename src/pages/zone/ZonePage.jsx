import styled from "styled-components";
import { useNavigate } from "react-router-dom";
import { Main } from "@/components/ui/Layout";
import { BranchPicker } from "@/components/branch/BranchPicker";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";

/** Misma elección de sucursal que la ventana, como página propia (enlace directo /sucursal). */
export default function ZonePage() {
  useDocumentTitle("Elegir sucursal");
  const navigate = useNavigate();
  return (
    <Main $narrow>
      <Card>
        <BranchPicker onDone={() => navigate(-1)} />
      </Card>
    </Main>
  );
}

const Card = styled.div`
  max-width: 32.5rem; margin: 2rem auto 0;
  border-radius: ${({ theme }) => theme.radii["2xl"]};
  border: 1px solid ${({ theme }) => theme.colors.border};
`;
