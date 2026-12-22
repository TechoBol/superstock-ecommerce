import { useState } from "react";
import styled from "styled-components";
import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/Button";
import { Input, Field, CheckRow } from "@/components/ui/Form";
import { AuthShell, AuthForm, GoogleWrap, Or, Foot, FormError, PasswordInput, PasswordChecklist } from "@/components/auth/AuthShell";
import { GoogleButton } from "@/components/auth/GoogleButton";
import { useAuthRedirect } from "@/hooks/useAuthRedirect";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { register } from "@/services/authService";
import { ROUTES } from "@/constants/routes";
import { isEmail, isPhone, isStrongPassword } from "@/utils/validators";

export default function RegisterPage() {
  useDocumentTitle("Crear cuenta");
  const location = useLocation();
  const done = useAuthRedirect();
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "", terms: false, news: false });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (form.name.trim().split(/\s+/).length < 2) errs.name = "Escribe tu nombre y apellido.";
    if (!isEmail(form.email)) errs.email = "Escribe un correo válido.";
    if (!isPhone(form.phone)) errs.phone = "Escribe un celular de 8 dígitos (ej. 71234567).";
    if (!isStrongPassword(form.password)) errs.password = "La contraseña no cumple los requisitos.";
    if (!form.terms) errs.terms = "Acepta los términos para crear tu cuenta.";
    setErrors(errs);
    if (Object.keys(errs).length) {
      document.querySelector("[aria-invalid='true']")?.focus();
      return;
    }
    const [firstName, ...rest] = form.name.trim().split(/\s+/);
    setLoading(true);
    setError("");
    try {
      done(await register({ firstName, lastName: rest.join(" "), email: form.email, phone: `+591 ${form.phone.replace(/\D/g, "").slice(-8)}`, password: form.password, newsletter: form.news }));
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  return (
    <AuthShell title="Crea tu cuenta." subtitle="Es gratis y toma menos de un minuto.">
      <GoogleWrap><GoogleButton>Registrarme con Google</GoogleButton></GoogleWrap>
      <Or>o</Or>
      <AuthForm onSubmit={submit} noValidate>
        {error && <FormError role="alert">{error} {error.includes("Inicia sesión") && <Link to={ROUTES.login} state={{ ...location.state, email: form.email }}>Iniciar sesión</Link>}</FormError>}
        <Field label="Nombre completo" error={errors.name}>
          {(p) => <Input {...p} autoComplete="name" placeholder="Nombre y apellido" value={form.name} onChange={set("name")} />}
        </Field>
        <Field label="Correo electrónico" error={errors.email}>
          {(p) => <Input {...p} type="email" autoComplete="email" placeholder="tu@correo.com" value={form.email} onChange={set("email")} />}
        </Field>
        <Field label="Celular" hint="Lo usamos para coordinar tus entregas por WhatsApp." error={errors.phone}>
          {(p) => (
            <Phone>
              <span aria-hidden="true">+591</span>
              <Input {...p} type="tel" inputMode="numeric" autoComplete="tel-national" placeholder="7XXXXXXX" value={form.phone} onChange={set("phone")} />
            </Phone>
          )}
        </Field>
        <Field label="Contraseña" error={errors.password}>
          {(p) => (
            <>
              <PasswordInput {...p} autoComplete="new-password" placeholder="Crea una contraseña" value={form.password} onChange={set("password")} />
              <PasswordChecklist value={form.password} />
            </>
          )}
        </Field>
        <div>
          <CheckRow $top>
            <input type="checkbox" checked={form.terms} onChange={set("terms")} aria-invalid={errors.terms ? true : undefined} />
            <span>Acepto los <Link to={ROUTES.terms} target="_blank">Términos y condiciones</Link> y la <Link to={ROUTES.privacy} target="_blank">Política de privacidad</Link>.</span>
          </CheckRow>
          {errors.terms && <ErrorText role="alert">{errors.terms}</ErrorText>}
        </div>
        <CheckRow $top>
          <input type="checkbox" checked={form.news} onChange={set("news")} />
          <span>Quiero recibir ofertas y novedades por correo (opcional).</span>
        </CheckRow>
        <Button type="submit" size="xl" block loading={loading}>Crear cuenta</Button>
      </AuthForm>
      <Small>Podrás agregar tus datos de facturación (NIT o CI y razón social) desde tu cuenta.</Small>
      <Foot>¿Ya tienes cuenta? <Link to={ROUTES.login} state={location.state}>Inicia sesión</Link></Foot>
    </AuthShell>
  );
}

const Phone = styled.div`
  display: flex; align-items: stretch; gap: 0.5rem;
  > span { display: grid; place-items: center; padding: 0 0.875rem; border-radius: ${({ theme }) => theme.radii.sm}; background: ${({ theme }) => theme.colors.surface}; font-size: 0.9375rem; font-weight: 500; }
  > input { flex: 1; }
`;
const ErrorText = styled.p`margin-top: 0.25rem; font-size: 0.8125rem; color: ${({ theme }) => theme.colors.danger};`;
const Small = styled.p`margin-top: 1.25rem; font-size: 0.875rem; color: ${({ theme }) => theme.colors.textSecondary};`;
