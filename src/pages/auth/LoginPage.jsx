import { useEffect, useState } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/Button";
import { Input, Field, CheckRow } from "@/components/ui/Form";
import { Row } from "@/components/ui/Layout";
import { Notice } from "@/components/ui/Feedback";
import { AuthShell, AuthForm, GoogleWrap, Or, Foot, FormError, PasswordInput } from "@/components/auth/AuthShell";
import { GoogleButton } from "@/components/auth/GoogleButton";
import { useAuthRedirect } from "@/hooks/useAuthRedirect";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { exchangeGoogleCode, login } from "@/services/authService";
import { ROUTES } from "@/constants/routes";
import { isEmail } from "@/utils/validators";

const GOOGLE_ERRORS = {
  unavailable: "El ingreso con Google todavía no está disponible. Entra con tu correo.",
  cancelled: "Cancelaste el ingreso con Google.",
  failed: "No pudimos entrar con Google. Intenta de nuevo.",
};

export default function LoginPage() {
  useDocumentTitle("Iniciar sesión");
  const location = useLocation();
  const [params] = useSearchParams();
  const done = useAuthRedirect();
  const [form, setForm] = useState({ email: location.state?.email ?? "", password: "", remember: true });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  // Vuelta del ingreso con Google: /ingresar?google=<código> o ?google_error=…
  const googleCode = params.get("google");
  const googleError = params.get("google_error");
  const [error, setError] = useState(() => GOOGLE_ERRORS[googleError] ?? (googleError ? GOOGLE_ERRORS.failed : ""));
  useEffect(() => {
    if (!googleCode) return;
    exchangeGoogleCode(googleCode)
      .then((session) => done(session))
      .catch(() => setError("No pudimos entrar con Google. Intenta de nuevo."));
  }, [googleCode]); // eslint-disable-line react-hooks/exhaustive-deps

  const submit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!isEmail(form.email)) errs.email = "Escribe un correo válido.";
    if (!form.password) errs.password = "Escribe tu contraseña.";
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setLoading(true);
    setError("");
    try {
      done(await login({ email: form.email, password: form.password, remember: form.remember }), form.remember);
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  return (
    <AuthShell title="Inicia sesión." subtitle="Entra a tu cuenta para ver tus pedidos, favoritos y facturas.">
      {location.state?.from && <Notice>Inicia sesión para continuar.</Notice>}
      <GoogleWrap><GoogleButton /></GoogleWrap>
      <Or>o</Or>
      <AuthForm onSubmit={submit} noValidate>
        {error && <FormError role="alert">{error}</FormError>}
        <Field label="Correo electrónico" error={errors.email}>
          {(p) => <Input {...p} type="email" autoComplete="email" placeholder="tu@correo.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />}
        </Field>
        <Field label="Contraseña" error={errors.password}>
          {(p) => <PasswordInput {...p} autoComplete="current-password" placeholder="Tu contraseña" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />}
        </Field>
        <Row $justify="space-between">
          <CheckRow>
            <input type="checkbox" checked={form.remember} onChange={(e) => setForm({ ...form, remember: e.target.checked })} />
            Mantener sesión iniciada
          </CheckRow>
          <Link to={ROUTES.recover} state={{ email: form.email }}>¿Olvidaste tu contraseña?</Link>
        </Row>
        <Button type="submit" size="xl" block loading={loading}>Iniciar sesión</Button>
      </AuthForm>
      <Foot>¿No tienes cuenta? <Link to={ROUTES.register} state={location.state}>Crear cuenta</Link></Foot>
    </AuthShell>
  );
}

