import { useState } from "react";
import styled from "styled-components";
import { MailExclamationPoint } from "lucide-react";
import { Notice } from "@/components/ui/Feedback";
import { LinkButton } from "@/components/ui/Button";
import { resendVerification } from "@/services/authService";
import { notify } from "@/stores/uiStore";

/** "Verifica tu correo" en Mi cuenta (no bloquea: se pedirá antes del primer pedido). */
export function VerifyEmailNotice({ email }) {
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const resend = async () => {
    setLoading(true);
    try {
      const res = await resendVerification();
      setSent(true);
      notify(res?.already ? "Tu correo ya estaba verificado" : "Te enviamos el enlace otra vez");
    } catch (err) {
      notify(err.message, "danger");
    } finally {
      setLoading(false);
    }
  };
  return (
    <Wrap>
      <Notice tone="warning" icon={MailExclamationPoint} title="Verifica tu correo">
        Te enviamos un enlace a <b>{email}</b>. Lo necesitas para recibir tus facturas y para hacer tu primer pedido.{" "}
        {sent ? "Revisa también la carpeta de spam." : (
          <LinkButton onClick={resend} disabled={loading}>{loading ? "Enviando…" : "Reenviar enlace"}</LinkButton>
        )}
      </Notice>
    </Wrap>
  );
}

const Wrap = styled.div`margin-bottom: 1.25rem;`;
