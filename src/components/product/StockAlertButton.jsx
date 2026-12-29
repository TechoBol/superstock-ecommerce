import { useState } from "react";
import styled from "styled-components";
import { Bell } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Modal, OverlayHeader, CloseButton } from "@/components/ui/Overlay";
import { Field, Input } from "@/components/ui/Form";
import { requestStockAlert } from "@/services/catalogService";
import { useAuthStore } from "@/stores/authStore";
import { notify } from "@/stores/uiStore";
import { isEmail } from "@/utils/validators";

/**
 * "Avisarme cuando vuelva" para productos agotados en la sucursal elegida.
 * Con sesión usa el correo de la cuenta; si no, lo pide en un modal.
 */
export function StockAlertButton({ slug, size = "xl", variant = "primary" }) {
  const accountEmail = useAuthStore((s) => s.user?.email);
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);
  const [asking, setAsking] = useState(false);
  const [email, setEmail] = useState("");
  const [error, setError] = useState(null);

  const register = async (to, fromModal) => {
    setLoading(true);
    setError(null);
    try {
      const res = await requestStockAlert(slug, to);
      setDone(true);
      setAsking(false);
      const where = res?.branch ? ` en ${res.branch}` : "";
      notify(res?.already ? `Ya estabas en la lista: te avisaremos a ${to}` : `Te avisaremos a ${to} cuando vuelva${where}`);
    } catch (err) {
      if (err.data?.code === "IN_STOCK") {
        setAsking(false);
        notify("¡Buenas noticias! Ya hay stock en tu sucursal. Recarga la página para comprarlo.");
      } else if (fromModal) {
        setError(err.message);
      } else {
        notify(err.message, "danger");
      }
    } finally {
      setLoading(false);
    }
  };

  const onClick = () => {
    if (accountEmail) register(accountEmail, false);
    else setAsking(true);
  };

  const submit = (e) => {
    e.preventDefault();
    const to = email.trim();
    if (!isEmail(to)) {
      setError("Revisa el correo.");
      return;
    }
    register(to, true);
  };

  return (
    <>
      <Button size={size} variant={variant} grow="1 1 12.5rem" onClick={onClick} loading={loading && !asking} disabled={done}>
        <Bell size={18} aria-hidden="true" />
        {done ? "Te avisaremos" : "Avisarme cuando vuelva"}
      </Button>

      <Modal open={asking} onClose={() => setAsking(false)} label="Avisarme cuando vuelva" width="28rem">
        <OverlayHeader>
          Avisarme cuando vuelva
          <CloseButton onClick={() => setAsking(false)} />
        </OverlayHeader>
        <Body onSubmit={submit} noValidate>
          <p>Te mandamos un correo apenas este producto vuelva a tener stock en tu sucursal. Solo ese aviso, nada más.</p>
          <Field label="Correo electrónico" error={error}>
            {(p) => (
              <Input
                {...p}
                type="email"
                autoComplete="email"
                placeholder="tu@correo.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoFocus
              />
            )}
          </Field>
          <Button type="submit" size="lg" loading={loading}>
            <Bell size={18} aria-hidden="true" /> Avisarme
          </Button>
        </Body>
      </Modal>
    </>
  );
}

const Body = styled.form`
  display: flex;
  flex-direction: column;
  gap: 1.125rem;
  padding: 1.5rem;
  p { font-size: 0.9375rem; line-height: 1.55; color: ${({ theme }) => theme.colors.textSecondary}; }
`;
