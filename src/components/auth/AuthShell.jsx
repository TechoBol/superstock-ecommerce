import { useState } from "react";
import styled from "styled-components";
import { Heart, Package, FileText, Eye, EyeOff, Check } from "lucide-react";
import { Input } from "@/components/ui/Form";
import { passwordRules } from "@/utils/validators";

/** Dos columnas: formulario + panel "Tu cuenta SuperStock" con los beneficios. */
export function AuthShell({ icon: Icon, title, subtitle, children }) {
  return (
    <Wrap>
      <Main>
        {Icon && <IconCircle><Icon size={28} aria-hidden="true" /></IconCircle>}
        <h1>{title}</h1>
        {subtitle && <Sub>{subtitle}</Sub>}
        {children}
      </Main>
      <Benefits>
        <p>Tu cuenta SuperStock</p>
        <h2>Compra más rápido. Sigue cada pedido.</h2>
        <ul>
          <li><Heart size={22} aria-hidden="true" /><span><b>Favoritos en todos tus dispositivos</b>Guarda productos y te avisamos si bajan de precio.</span></li>
          <li><Package size={22} aria-hidden="true" /><span><b>Pedidos y entregas</b>Mira el estado de tu pedido y tu historial de compras.</span></li>
          <li><FileText size={22} aria-hidden="true" /><span><b>Facturas al instante</b>Guarda tu NIT o CI y recibe tus facturas por correo.</span></li>
        </ul>
      </Benefits>
    </Wrap>
  );
}

/** Campo de contraseña con botón Mostrar / Ocultar. */
export function PasswordInput(props) {
  const [visible, setVisible] = useState(false);
  return (
    <PwWrap>
      <Input {...props} type={visible ? "text" : "password"} />
      <button type="button" onClick={() => setVisible((v) => !v)} aria-label={visible ? "Ocultar contraseña" : "Mostrar contraseña"} aria-pressed={visible}>
        {visible ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
      </button>
    </PwWrap>
  );
}

/** Lista de requisitos que se marcan a medida que se escribe. */
export function PasswordChecklist({ value }) {
  return (
    <Rules aria-label="Requisitos de la contraseña">
      {passwordRules.map((r) => {
        const ok = r.test(value);
        return <li key={r.id} data-ok={ok}><Check size={14} strokeWidth={3} aria-hidden="true" />{r.label}<span className="sr-only">{ok ? " (cumplido)" : " (pendiente)"}</span></li>;
      })}
    </Rules>
  );
}

export const AuthForm = styled.form`display: flex; flex-direction: column; gap: 1.125rem; margin-top: 1.25rem;`;
export const GoogleWrap = styled.div`margin-top: 1.5rem;`;
export const Or = styled.div`
  display: flex; align-items: center; gap: 0.875rem; margin: 1.25rem 0 0;
  font-size: 0.875rem; color: ${({ theme }) => theme.colors.textSecondary};
  &::before, &::after { content: ""; flex: 1; height: 1px; background: ${({ theme }) => theme.colors.border}; }
`;
export const Foot = styled.p`
  margin-top: 1.5rem; font-size: 0.9375rem; color: ${({ theme }) => theme.colors.textSecondary};
  a { font-weight: 600; }
`;
export const FormError = styled.p`
  padding: 0.75rem 1rem; border-radius: ${({ theme }) => theme.radii.sm};
  background: ${({ theme }) => theme.colors.dangerBg}; color: ${({ theme }) => theme.colors.danger};
  font-size: 0.875rem; font-weight: 500;
`;

const Wrap = styled.div`
  width: 100%; max-width: 62rem;
  display: flex; flex-wrap: wrap; gap: 3rem; align-items: flex-start;
`;
const Main = styled.div`
  flex: 1 1 24rem; min-width: 0; max-width: 27.5rem; margin: 0 auto;
  h1 { font-size: 2.5rem; font-weight: 700; letter-spacing: -0.04em; line-height: 1.08; }
  ${({ theme }) => theme.media.mobile} { h1 { font-size: 2rem; } }
`;
const Sub = styled.p`margin-top: 0.625rem; font-size: 1rem; line-height: 1.55; color: ${({ theme }) => theme.colors.textSecondary};`;
const IconCircle = styled.div`
  width: 3.75rem; height: 3.75rem; margin-bottom: 1.25rem;
  display: grid; place-items: center; border-radius: 50%;
  background: ${({ theme }) => theme.colors.surface}; color: ${({ theme }) => theme.colors.primary};
`;
const Benefits = styled.aside`
  flex: 1 1 22rem; min-width: 0;
  padding: 2.5rem; border-radius: ${({ theme }) => theme.radii["3xl"]};
  background: ${({ theme }) => theme.colors.ink}; color: ${({ theme }) => theme.colors.onDarkStrong};
  > p { font-size: 0.8125rem; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; color: ${({ theme }) => theme.colors.sage}; }
  h2 { margin-top: 0.75rem; font-size: 2rem; line-height: 1.1; font-weight: 700; letter-spacing: -0.035em; color: ${({ theme }) => theme.colors.white}; }
  ul { list-style: none; padding: 0; margin: 2rem 0 0; display: flex; flex-direction: column; gap: 1.375rem; }
  li { display: flex; gap: 0.875rem; }
  svg { flex-shrink: 0; color: ${({ theme }) => theme.colors.sage}; }
  b { display: block; font-size: 1rem; font-weight: 600; color: ${({ theme }) => theme.colors.white}; }
  span { font-size: 0.875rem; line-height: 1.5; color: ${({ theme }) => theme.colors.onDark}; }
  ${({ theme }) => theme.media.tablet} { display: none; }
`;
const PwWrap = styled.div`
  position: relative;
  input { padding-right: 3rem; }
  button {
    position: absolute; right: 0.375rem; top: 50%; transform: translateY(-50%);
    width: 2.5rem; height: 2.5rem; display: grid; place-items: center;
    border: 0; border-radius: 50%; background: transparent; color: ${({ theme }) => theme.colors.textSecondary};
  }
`;
const Rules = styled.ul`
  list-style: none; padding: 0; margin: 0.5rem 0 0; display: flex; flex-direction: column; gap: 0.375rem;
  li { display: flex; align-items: center; gap: 0.5rem; font-size: 0.8125rem; color: ${({ theme }) => theme.colors.textMuted}; }
  li svg { opacity: 0.35; }
  li[data-ok="true"] { color: ${({ theme }) => theme.colors.primary}; font-weight: 500; }
  li[data-ok="true"] svg { opacity: 1; }
`;
