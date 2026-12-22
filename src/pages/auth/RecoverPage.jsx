import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { KeyRound } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input, Field } from "@/components/ui/Form";
import { AuthShell, AuthForm, Foot, FormError } from "@/components/auth/AuthShell";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { requestRecovery } from "@/services/authService";
import { ROUTES } from "@/constants/routes";
import { isEmail } from "@/utils/validators";

export default function RecoverPage() {
  useDocumentTitle("Recuperar contraseña");
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState(location.state?.email ?? "");
  const [invalid, setInvalid] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!isEmail(email)) {
      setInvalid(true);
      return;
    }
    setLoading(true);
    try {
      await requestRecovery(email.trim());
      navigate(ROUTES.recoverSent, { state: { email: email.trim() } });
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  return (
    <AuthShell icon={KeyRound} title="¿Olvidaste tu contraseña?" subtitle="Escribe el correo de tu cuenta y te enviaremos un enlace para crear una nueva.">
      <AuthForm onSubmit={submit} noValidate>
        {error && <FormError role="alert">{error}</FormError>}
        <Field label="Correo electrónico" error={invalid ? "Escribe un correo válido." : null}>
          {(p) => <Input {...p} type="email" autoComplete="email" placeholder="tu@correo.com" value={email} onChange={(e) => { setEmail(e.target.value); setInvalid(false); }} />}
        </Field>
        <Button type="submit" size="xl" block loading={loading}>Enviar enlace</Button>
      </AuthForm>
      <Foot>¿Te registraste con Google? Entonces no necesitas contraseña: usa <b>Continuar con Google</b> al iniciar sesión.</Foot>
      <Foot><Link to={ROUTES.login}>‹ Volver a iniciar sesión</Link></Foot>
    </AuthShell>
  );
}
