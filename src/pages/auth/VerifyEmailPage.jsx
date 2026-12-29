import { useEffect, useRef, useState } from "react";
import styled from "styled-components";
import { Link, useSearchParams } from "react-router-dom";
import { MailCheck, MailX } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Spinner } from "@/components/ui/Feedback";
import { AuthShell } from "@/components/auth/AuthShell";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { verifyEmail } from "@/services/authService";
import { useAuthStore } from "@/stores/authStore";
import { ROUTES } from "@/constants/routes";

/** /verificar-correo?token=… (enlace del correo de bienvenida) */
export default function VerifyEmailPage() {
  useDocumentTitle("Verificar correo");
  const [params] = useSearchParams();
  const token = params.get("token");
  const loggedIn = useAuthStore((s) => Boolean(s.token));
  const [state, setState] = useState(token ? { status: "loading" } : { status: "error", message: "El enlace está incompleto." });
  const ran = useRef(false);

  useEffect(() => {
    if (!token || ran.current) return; // el enlace es de un solo uso: no repetir en StrictMode
    ran.current = true;
    verifyEmail(token)
      .then((res) => {
        const { user, setUser } = useAuthStore.getState();
        if (user && res.user?.id === user.id) setUser(res.user);
        setState({ status: "ok" });
      })
      .catch((err) => setState({ status: "error", message: err.message }));
  }, [token]);

  if (state.status === "loading") {
    return (
      <AuthShell title="Verificando tu correo…">
        <Center><Spinner /></Center>
      </AuthShell>
    );
  }
  if (state.status === "ok") {
    return (
      <AuthShell icon={MailCheck} title="¡Correo verificado!" subtitle="Listo. Ahí te llegarán tus facturas y el estado de tus pedidos.">
        <Box>
          <Button size="lg" block to={loggedIn ? ROUTES.account : ROUTES.login}>{loggedIn ? "Ir a mi cuenta" : "Iniciar sesión"}</Button>
          <Link to={ROUTES.home}>Seguir comprando</Link>
        </Box>
      </AuthShell>
    );
  }
  return (
    <AuthShell icon={MailX} title="No pudimos verificar tu correo." subtitle={state.message}>
      <Box>
        <Button size="lg" block to={loggedIn ? ROUTES.account : ROUTES.login}>
          {loggedIn ? "Pedir un enlace nuevo desde mi cuenta" : "Iniciar sesión para pedir otro"}
        </Button>
        <Link to={ROUTES.home}>Volver a la tienda</Link>
      </Box>
    </AuthShell>
  );
}

const Center = styled.div`display: grid; place-items: center; padding: 2rem 0;`;
const Box = styled.div`
  display: flex; flex-direction: column; gap: 1rem; margin-top: 1.75rem;
  > a { text-align: center; font-size: 0.9375rem; font-weight: 600; }
`;
