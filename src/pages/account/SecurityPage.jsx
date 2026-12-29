import { useState } from "react";
import styled from "styled-components";
import { Link } from "react-router-dom";
import { Monitor, Smartphone } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Field, FormGrid } from "@/components/ui/Form";
import { Badge, Spinner } from "@/components/ui/Feedback";
import { AccountHeader, AccountCard } from "@/components/account/AccountHeader";
import { PasswordInput, PasswordChecklist } from "@/components/auth/AuthShell";
import { useAsync } from "@/hooks/useAsync";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { changePassword, listDevices, requestAccountDeletion, revokeDevice } from "@/services/accountService";
import { notify } from "@/stores/uiStore";
import { ROUTES } from "@/constants/routes";
import { confirmAction } from "@/utils/confirm";
import { isStrongPassword } from "@/utils/validators";
import { useAuthStore } from "@/stores/authStore";

export default function SecurityPage() {
  useDocumentTitle("Seguridad");
  return (
    <>
      <AccountHeader title="Seguridad." subtitle="Cuida el acceso a tu cuenta." />
      <PasswordCard />
      <DevicesCard />
      <DeleteCard />
    </>
  );
}

function PasswordCard() {
  const hasPassword = useAuthStore((s) => s.user?.hasPassword !== false);
  const setUser = useAuthStore((s) => s.setUser);
  const [f, setF] = useState({ current: "", next: "", repeat: "" });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (hasPassword && !f.current) errs.current = "Escribe tu contraseña actual.";
    if (!isStrongPassword(f.next)) errs.next = "La nueva contraseña no cumple los requisitos.";
    if (f.repeat !== f.next) errs.repeat = "Las contraseñas no coinciden.";
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setSaving(true);
    try {
      await changePassword({ current: f.current, next: f.next });
      setF({ current: "", next: "", repeat: "" });
      if (!hasPassword) setUser({ ...useAuthStore.getState().user, hasPassword: true });
      notify(hasPassword ? "Contraseña actualizada" : "Contraseña creada");
    } catch (err) {
      setErrors({ current: err.message });
    } finally {
      setSaving(false);
    }
  };

  return (
    <AccountCard>
      <Form onSubmit={submit} noValidate>
        <div>
          <h2>{hasPassword ? "Cambiar contraseña" : "Crear contraseña"}</h2>
          <Muted>
            {hasPassword
              ? "Te pediremos iniciar sesión de nuevo en tus otros dispositivos."
              : "Entras con Google. Crea una contraseña para poder entrar también con tu correo."}
          </Muted>
        </div>
        <FormGrid $cols={1}>
          {hasPassword && <Field label="Contraseña actual" error={errors.current}>{(p) => <PasswordInput {...p} autoComplete="current-password" value={f.current} onChange={set("current")} />}</Field>}
          <Field label="Nueva contraseña" error={errors.next}>
            {(p) => <><PasswordInput {...p} autoComplete="new-password" value={f.next} onChange={set("next")} /><PasswordChecklist value={f.next} /></>}
          </Field>
          <Field label="Repite la nueva contraseña" error={errors.repeat}>{(p) => <PasswordInput {...p} autoComplete="new-password" value={f.repeat} onChange={set("repeat")} />}</Field>
        </FormGrid>
        <Buttons>
          <Button type="submit" loading={saving}>{hasPassword ? "Actualizar contraseña" : "Crear contraseña"}</Button>
          <Link to={ROUTES.recover}>¿La olvidaste? Recupérala</Link>
        </Buttons>
      </Form>
    </AccountCard>
  );
}

function DevicesCard() {
  const { data: devices, setData } = useAsync(listDevices, []);
  const others = devices?.filter((d) => !d.current) ?? [];

  const revoke = async (id) => {
    try {
      setData(await revokeDevice(id));
      notify(id === "others" ? "Cerramos la sesión en los demás dispositivos" : "Sesión cerrada en ese dispositivo");
    } catch (err) {
      notify(err.message, "danger");
    }
  };

  return (
    <AccountCard>
      <h2>Dispositivos con sesión iniciada</h2>
      <Muted>Si no reconoces un dispositivo, cierra su sesión y cambia tu contraseña.</Muted>
      {!devices ? <Spinner /> : (
        <Devices>
          {devices.map((d) => {
            const Icon = d.type === "mobile" ? Smartphone : Monitor;
            return (
              <li key={d.id}>
                <Icon size={22} aria-hidden="true" />
                <div><b>{d.name}</b><span>{d.place} · {d.lastSeen}</span></div>
                {d.current ? <Badge $tone="soft">Este dispositivo</Badge> : <Button size="sm" variant="outline" onClick={() => revoke(d.id)}>Cerrar sesión</Button>}
              </li>
            );
          })}
        </Devices>
      )}
      {others.length > 1 && <Button variant="ghost" onClick={() => confirmAction("¿Cerrar la sesión en todos los demás dispositivos?") && revoke("others")}>Cerrar sesión en los demás dispositivos</Button>}
    </AccountCard>
  );
}

function DeleteCard() {
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const request = async () => {
    if (!confirmAction("¿Seguro? Te enviaremos un correo para confirmar la eliminación de tu cuenta.")) return;
    setLoading(true);
    try {
      await requestAccountDeletion();
      setSent(true);
    } catch (err) {
      notify(err.message, "danger");
    } finally {
      setLoading(false);
    }
  };
  return (
    <AccountCard>
      <h2>Eliminar mi cuenta</h2>
      <Muted>Se borran tus datos, direcciones y favoritos. Tus facturas se conservan por ley. Esta acción no se puede deshacer.</Muted>
      <Danger>
        {sent ? <Muted>Te enviamos un correo para confirmar. Tu cuenta sigue activa hasta que lo confirmes.</Muted> : <Button variant="danger" onClick={request} loading={loading}>Solicitar eliminación de cuenta</Button>}
      </Danger>
    </AccountCard>
  );
}

const Form = styled.form`display: flex; flex-direction: column; gap: 1.25rem; max-width: 30rem;`;
const Muted = styled.p`margin-top: 0.375rem; font-size: 0.9375rem; line-height: 1.55; color: ${({ theme }) => theme.colors.textSecondary};`;
const Buttons = styled.div`display: flex; flex-wrap: wrap; align-items: center; gap: 1rem; a { font-size: 0.9375rem; font-weight: 600; }`;
const Devices = styled.ul`
  list-style: none; padding: 0; margin: 1.25rem 0 1rem;
  li { display: flex; flex-wrap: wrap; align-items: center; gap: 0.875rem; padding: 0.875rem 0; border-bottom: 1px solid ${({ theme }) => theme.colors.borderSoft}; }
  li:last-child { border-bottom: 0; }
  svg { flex-shrink: 0; color: ${({ theme }) => theme.colors.primary}; }
  li > div { flex: 1 1 12rem; min-width: 0; }
  b { display: block; font-size: 0.9375rem; font-weight: 600; }
  span { display: block; font-size: 0.8125rem; color: ${({ theme }) => theme.colors.textSecondary}; }
`;
const Danger = styled.div`margin-top: 1.25rem;`;
