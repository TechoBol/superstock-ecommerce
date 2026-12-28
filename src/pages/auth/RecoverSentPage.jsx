import { useEffect, useState } from "react";
import styled from "styled-components";
import { Link, Navigate, useLocation } from "react-router-dom";
import { MailCheck } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Feedback";
import { AuthShell, Foot } from "@/components/auth/AuthShell";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { requestRecovery } from "@/services/authService";
import { notify } from "@/stores/uiStore";
import { mocked } from "@/api/config";
import { ROUTES } from "@/constants/routes";

const WAIT_S = 60;

export default function RecoverSentPage() {
  useDocumentTitle("Revisa tu correo");
  const email = useLocation().state?.email;
  const [wait, setWait] = useState(WAIT_S);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (wait <= 0) return;
    const t = setTimeout(() => setWait((w) => w - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);

  if (!email) return <Navigate to={ROUTES.recover} replace />;

  const resend = async () => {
    setLoading(true);
    await requestRecovery(email).catch(() => {});
    setLoading(false);
    setWait(WAIT_S);
    notify("Te enviamos el enlace otra vez");
  };

  return (
    <AuthShell
      icon={MailCheck}
      title="Revisa tu correo."
      subtitle={<>Si existe una cuenta con <b>{email}</b>, te enviamos un enlace para crear una nueva contraseña. El enlace vence en 30 minutos.</>}
    >
      <Box>
        <Notice title="¿No te llegó?">Revisa tu carpeta de spam o correo no deseado, o espera un minuto y vuelve a intentarlo.</Notice>
        <Button variant="outline" size="lg" block onClick={resend} loading={loading} disabled={wait > 0}>
          {wait > 0 ? `Reenviar enlace en ${wait} s` : "Reenviar enlace"}
        </Button>
        <Link to={ROUTES.recover} state={{ email }}>Usar otro correo</Link>
        {mocked("auth") && <Link to={`${ROUTES.newPassword}?token=demo&email=${encodeURIComponent(email)}`}>Abrir el enlace del correo (demo)</Link>}
      </Box>
      <Foot><Link to={ROUTES.login}>‹ Volver a iniciar sesión</Link></Foot>
    </AuthShell>
  );
}

const Box = styled.div`
  display: flex; flex-direction: column; gap: 1rem; margin-top: 1.75rem;
  > a { text-align: center; font-size: 0.9375rem; font-weight: 600; }
`;
