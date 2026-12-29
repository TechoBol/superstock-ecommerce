import { useState } from "react";
import styled from "styled-components";
import { BadgeCheck } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input, Field, FormGrid } from "@/components/ui/Form";
import { AccountHeader, AccountCard } from "@/components/account/AccountHeader";
import { AvatarCard } from "@/components/account/AvatarCard";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { updateProfile } from "@/services/accountService";
import { useAuthStore } from "@/stores/authStore";
import { notify } from "@/stores/uiStore";
import { confirmAction } from "@/utils/confirm";
import { isEmail, isPhone } from "@/utils/validators";

const pick = (u) => ({ firstName: u.firstName ?? "", lastName: u.lastName ?? "", email: u.email ?? "", phone: u.phone ?? "", ci: u.ci ?? "", birthDate: u.birthDate ?? "" });

export default function ProfilePage() {
  useDocumentTitle("Datos personales");
  const user = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);
  const [f, setF] = useState(() => pick(user));
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const dirty = JSON.stringify(f) !== JSON.stringify(pick(user));
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const save = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!f.firstName.trim()) errs.firstName = "Escribe tu nombre.";
    if (!f.lastName.trim()) errs.lastName = "Escribe tu apellido.";
    if (!isEmail(f.email)) errs.email = "Escribe un correo válido.";
    if (!isPhone(f.phone)) errs.phone = "Escribe un celular de 8 dígitos.";
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setSaving(true);
    try {
      const emailChanged = f.email.trim().toLowerCase() !== user.email.toLowerCase();
      setUser(await updateProfile({ ...f, ...(emailChanged ? { emailVerified: false } : {}) }));
      notify(emailChanged ? "Guardado. Te enviamos un correo para verificar la nueva dirección." : "Cambios guardados");
    } catch (err) {
      notify(err.message, "danger");
    } finally {
      setSaving(false);
    }
  };

  const disconnectGoogle = async () => {
    if (!confirmAction("¿Desconectar Google? Podrás seguir entrando con tu correo y contraseña.")) return;
    try {
      setUser(await updateProfile({ google: null }));
      notify("Google desconectado");
    } catch (err) {
      notify(err.message, "danger"); // p. ej. todavía no tiene contraseña
    }
  };

  return (
    <>
      <AccountHeader title="Datos personales." subtitle="Con estos datos te contactamos por tus pedidos." />
      <AvatarCard />
      <AccountCard>
        <Form onSubmit={save} noValidate>
          <h2>Tu información</h2>
          <FormGrid>
            <Field label="Nombre" error={errors.firstName}>{(p) => <Input {...p} autoComplete="given-name" value={f.firstName} onChange={set("firstName")} />}</Field>
            <Field label="Apellido" error={errors.lastName}>{(p) => <Input {...p} autoComplete="family-name" value={f.lastName} onChange={set("lastName")} />}</Field>
            <Field label="Correo electrónico" error={errors.email} hint={user.emailVerified && f.email === user.email ? <Verified><BadgeCheck size={14} aria-hidden="true" />Verificado</Verified> : "Te enviaremos un correo para verificarlo."}>
              {(p) => <Input {...p} type="email" autoComplete="email" value={f.email} onChange={set("email")} />}
            </Field>
            <Field label="Celular (WhatsApp)" hint="Lo usamos para coordinar tus entregas." error={errors.phone}>{(p) => <Input {...p} type="tel" autoComplete="tel" value={f.phone} onChange={set("phone")} />}</Field>
            <Field label="CI" optional hint="Lo pedimos al retirar en tienda.">{(p) => <Input {...p} inputMode="numeric" value={f.ci} onChange={set("ci")} />}</Field>
            <Field label="Fecha de nacimiento" optional>{(p) => <Input {...p} type="date" value={f.birthDate} onChange={set("birthDate")} />}</Field>
          </FormGrid>
          <Buttons>
            <Button type="submit" loading={saving} disabled={!dirty}>Guardar cambios</Button>
            <Button variant="ghost" disabled={!dirty} onClick={() => { setF(pick(user)); setErrors({}); }}>Descartar</Button>
          </Buttons>
        </Form>
      </AccountCard>

      <AccountCard>
        <h2>Cuentas conectadas</h2>
        <Muted>Puedes iniciar sesión con Google o con tu correo y contraseña.</Muted>
        <Connected>
          <G aria-hidden="true">G</G>
          <div>
            <b>Google</b>
            <span>{user.google ? `Conectada como ${user.google}` : "No conectada"}</span>
          </div>
          {user.google && <Button size="sm" variant="outline" onClick={disconnectGoogle}>Desconectar</Button>}
        </Connected>
      </AccountCard>
    </>
  );
}

const Form = styled.form`display: flex; flex-direction: column; gap: 1.25rem;`;
const Buttons = styled.div`display: flex; flex-wrap: wrap; gap: 0.75rem;`;
const Verified = styled.span`display: inline-flex; align-items: center; gap: 0.25rem; color: ${({ theme }) => theme.colors.primary}; font-weight: 600;`;
const Muted = styled.p`margin-top: 0.375rem; font-size: 0.9375rem; color: ${({ theme }) => theme.colors.textSecondary};`;
const Connected = styled.div`
  display: flex; align-items: center; gap: 0.875rem; margin-top: 1.25rem;
  padding: 1rem 1.125rem; border-radius: 1rem; background: ${({ theme }) => theme.colors.surfaceAlt};
  > div { flex: 1; min-width: 0; }
  > div b { display: block; font-size: 0.9375rem; font-weight: 600; }
  > div span { display: block; font-size: 0.875rem; color: ${({ theme }) => theme.colors.textSecondary}; overflow-wrap: anywhere; }
`;
const G = styled.span`
  flex-shrink: 0; width: 2.5rem; height: 2.5rem; display: grid; place-items: center; border-radius: 50%;
  background: ${({ theme }) => theme.colors.bg}; border: 1px solid ${({ theme }) => theme.colors.border};
  font-size: 1rem; font-weight: 700; line-height: 1; color: ${({ theme }) => theme.colors.primary};
`;
