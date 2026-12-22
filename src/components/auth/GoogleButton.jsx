import styled from "styled-components";
import { Button } from "@/components/ui/Button";
import { startGoogleLogin } from "@/services/authService";
import { notify } from "@/stores/uiStore";

export function GoogleButton({ children = "Continuar con Google" }) {
  const onClick = () => {
    if (!startGoogleLogin()) notify("El ingreso con Google estará disponible cuando conectemos el backend.");
  };
  return (
    <Button variant="outline" size="lg" block onClick={onClick}>
      <G aria-hidden="true">G</G>{children}
    </Button>
  );
}

const G = styled.span`
  display: inline-grid; place-items: center; width: 1.375rem; height: 1.375rem;
  border-radius: 50%; background: ${({ theme }) => theme.colors.surface};
  font-size: 0.8125rem; font-weight: 700; color: ${({ theme }) => theme.colors.primary};
`;
