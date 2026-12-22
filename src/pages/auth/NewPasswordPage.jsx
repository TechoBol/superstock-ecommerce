import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { LockKeyhole } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Form";
import { Notice } from "@/components/ui/Feedback";
import { AuthShell, AuthForm, Foot, FormError, PasswordInput, PasswordChecklist } from "@/components/auth/AuthShell";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { resetPassword } from "@/services/authService";
import { notify } from "@/stores/uiStore";
import { ROUTES } from "@/constants/routes";
import { isStrongPassword } from "@/utils/validators";

export default function NewPasswordPage() {
  useDocumentTitle("Nueva contraseña");
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const token = params.get("token");
  const email = params.get("email");
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (!token) {
    return (
      <AuthShell icon={LockKeyhole} title="El enlace no es válido.">
        <Notice tone="warning">El enlace venció o ya se usó. Pide uno nuevo para crear tu contraseña.</Notice>
        <Foot><Link to={ROUTES.recover}>Pedir un enlace nuevo ›</Link></Foot>
      </AuthShell>
    );
  }

  const submit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!isStrongPassword(pw)) errs.pw = "La contraseña no cumple los requisitos.";
    if (pw2 !== pw) errs.pw2 = "Las contraseñas no coinciden.";
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setLoading(true);
    try {
      await resetPassword({ token, email, password: pw });
      notify("Listo: ya puedes entrar con tu nueva contraseña");
      navigate(ROUTES.login, { replace: true, state: { email } });
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  return (
    <AuthShell icon={LockKeyhole} title="Crea una nueva contraseña." subtitle="Elige una contraseña que no uses en otros sitios.">
      <AuthForm onSubmit={submit} noValidate>
        {error && <FormError role="alert">{error}</FormError>}
        <Field label="Nueva contraseña" error={errors.pw}>
          {(p) => (
            <>
              <PasswordInput {...p} autoComplete="new-password" placeholder="Nueva contraseña" value={pw} onChange={(e) => setPw(e.target.value)} />
              <PasswordChecklist value={pw} />
            </>
          )}
        </Field>
        <Field label="Repite la contraseña" error={errors.pw2}>
          {(p) => <PasswordInput {...p} autoComplete="new-password" placeholder="Repite la contraseña" value={pw2} onChange={(e) => setPw2(e.target.value)} />}
        </Field>
        <Button type="submit" size="xl" block loading={loading}>Guardar y volver a iniciar sesión</Button>
      </AuthForm>
      <Foot>Por seguridad, cerraremos tu sesión en los demás dispositivos.</Foot>
    </AuthShell>
  );
}
