import { useState } from "react";
import styled from "styled-components";
import { Link, useSearchParams } from "react-router-dom";
import { UserX, CircleCheck } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Feedback";
import { AuthShell, FormError } from "@/components/auth/AuthShell";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { confirmAccountDeletion } from "@/services/authService";
import { useAuthStore } from "@/stores/authStore";
import { ROUTES } from "@/constants/routes";

/** /eliminar-cuenta?token=… (enlace del correo). Pide un clic más antes de borrar. */
export default function DeleteAccountPage() {
  useDocumentTitle("Eliminar mi cuenta");
  const [params] = useSearchParams();
  const token = params.get("token");
  const [done, setDone] = useState(false);
  const [error, setError] = useState(token ? "" : "El enlace está incompleto. Pídelo otra vez desde Mi cuenta → Seguridad.");
  const [loading, setLoading] = useState(false);

  const confirm = async () => {
    setLoading(true);
    setError("");
    try {
      await confirmAccountDeletion(token);
      useAuthStore.getState().logout();
      setDone(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (done) {
    return (
      <AuthShell icon={CircleCheck} title="Tu cuenta fue eliminada." subtitle="Borramos tus datos, direcciones y datos de facturación. Tus facturas se conservan por ley.">
        <Box><Button size="lg" block to={ROUTES.home}>Volver a la tienda</Button></Box>
      </AuthShell>
    );
  }

  return (
    <AuthShell icon={UserX} title="¿Eliminar tu cuenta?" subtitle="Se borran tus datos, direcciones y datos de facturación guardados. Esta acción no se puede deshacer.">
      <Box>
        <Notice>Tus facturas y pedidos ya hechos se conservan por ley, pero sin tus datos de contacto.</Notice>
        {error && <FormError role="alert">{error}</FormError>}
        <Button variant="danger" size="lg" block onClick={confirm} loading={loading} disabled={!token}>Sí, eliminar mi cuenta</Button>
        <Link to={ROUTES.home}>No, conservar mi cuenta</Link>
      </Box>
    </AuthShell>
  );
}

const Box = styled.div`
  display: flex; flex-direction: column; gap: 1rem; margin-top: 1.75rem;
  > a { text-align: center; font-size: 0.9375rem; font-weight: 600; }
`;
