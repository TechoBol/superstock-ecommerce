import { useId } from "react";
import styled, { css } from "styled-components";
import { ChevronDown } from "lucide-react";

const control = css`
  width: 100%;
  height: 3rem;
  padding: 0 0.875rem;
  border: 1px solid ${({ theme, $invalid }) => ($invalid ? theme.colors.danger : theme.colors.sage)};
  border-radius: ${({ theme }) => theme.radii.sm};
  background: ${({ theme }) => theme.colors.white};
  font-size: 0.9375rem;
  color: ${({ theme }) => theme.colors.ink};
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
  &::placeholder { color: ${({ theme }) => theme.colors.textMuted}; }
  &:focus { outline: none; border-color: ${({ theme }) => theme.colors.primary}; box-shadow: ${({ theme }) => theme.shadows.focus}; }
  &:disabled { background: ${({ theme }) => theme.colors.surfaceAlt}; color: ${({ theme }) => theme.colors.textSecondary}; }
`;

export const Input = styled.input`${control}`;
export const Textarea = styled.textarea`${control} height: auto; min-height: 6rem; padding: 0.75rem 0.875rem; resize: vertical;`;

const SelectWrap = styled.div`
  position: relative;
  svg { position: absolute; right: 0.875rem; top: 50%; transform: translateY(-50%); pointer-events: none; color: ${({ theme }) => theme.colors.textSecondary}; }
`;
const NativeSelect = styled.select`${control} appearance: none; padding-right: 2.5rem; font-weight: 500;`;

export function Select({ children, ...props }) {
  return (
    <SelectWrap>
      <NativeSelect {...props}>{children}</NativeSelect>
      <ChevronDown size={18} aria-hidden="true" />
    </SelectWrap>
  );
}

/** Select tipo píldora de "Ordenar por" */
export const PillSelect = styled.select`
  height: 2.75rem;
  padding: 0 2.25rem 0 0.875rem;
  border: 1px solid ${({ theme }) => theme.colors.sage};
  border-radius: ${({ theme }) => theme.radii.pill};
  background: ${({ theme }) => theme.colors.white} url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' fill='none' stroke='%234A5E4A' stroke-width='2'%3E%3Cpath d='M4 6l4 4 4-4'/%3E%3C/svg%3E") no-repeat right 0.75rem center;
  appearance: none;
  font-size: 0.9375rem;
  font-weight: 500;
  color: ${({ theme }) => theme.colors.ink};
`;

export const Label = styled.label`
  display: block;
  margin-bottom: 0.375rem;
  font-size: 0.875rem;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.ink};
`;

export const Hint = styled.p`
  margin-top: 0.375rem;
  font-size: 0.8125rem;
  line-height: 1.45;
  color: ${({ theme, $error }) => ($error ? theme.colors.danger : theme.colors.textSecondary)};
  ${({ $error }) => $error && css`font-weight: 500;`}
`;

/**
 * Campo completo: etiqueta + control + ayuda/error.
 * <Field label="Correo" hint="…" error={errors.email}><Input … /></Field>
 * El id se genera solo y se conecta con la etiqueta y el mensaje.
 */
export function Field({ label, hint, error, children, optional, className }) {
  const id = useId();
  const msgId = `${id}-msg`;
  const child = typeof children === "function"
    ? children({ id, "aria-describedby": hint || error ? msgId : undefined, "aria-invalid": error ? true : undefined, $invalid: Boolean(error) })
    : children;
  return (
    <div className={className}>
      {label && (
        <Label htmlFor={id}>
          {label}
          {optional && <OptionalMark> (opcional)</OptionalMark>}
        </Label>
      )}
      {child}
      {(error || hint) && <Hint id={msgId} $error={Boolean(error)}>{error || hint}</Hint>}
    </div>
  );
}

const OptionalMark = styled.span`
  font-weight: 400;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

/** Rejilla de campos: 2 columnas en escritorio, 1 en móvil. */
export const FormGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(${({ $cols = 2 }) => $cols}, minmax(0, 1fr));
  gap: 1rem 1.25rem;
  > .full { grid-column: 1 / -1; }
  ${({ theme }) => theme.media.mobile} { grid-template-columns: 1fr; }
`;

export const CheckRow = styled.label`
  display: flex;
  align-items: ${({ $top }) => ($top ? "flex-start" : "center")};
  gap: 0.625rem;
  min-height: 2.25rem;
  font-size: 0.9375rem;
  line-height: 1.45;
  cursor: pointer;
  input { flex-shrink: 0; width: 1.125rem; height: 1.125rem; margin: ${({ $top }) => ($top ? "0.15rem 0 0" : "0")}; }
`;

/**
 * Opción grande con radio: "Envío a domicilio · Bs. 30".
 * <RadioCard name="entrega" checked onChange title="…" text="…" aside="Bs. 30" />
 */
export function RadioCard({ title, text, aside, children, checked, ...input }) {
  return (
    <RadioCardBox $checked={checked}>
      <input type="radio" checked={checked} {...input} />
      <RadioCardBody>
        <RadioCardTitle>{title}</RadioCardTitle>
        {text && <RadioCardText>{text}</RadioCardText>}
        {children}
      </RadioCardBody>
      {aside && <RadioCardAside>{aside}</RadioCardAside>}
    </RadioCardBox>
  );
}

const RadioCardBox = styled.label`
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
  border-radius: 1rem;
  border: ${({ $checked, theme }) => ($checked ? `2px solid ${theme.colors.primary}` : `1px solid ${theme.colors.sage}`)};
  padding: ${({ $checked }) => ($checked ? "calc(0.875rem - 1px) calc(1rem - 1px)" : "0.875rem 1rem")};
  background: ${({ theme }) => theme.colors.white};
  cursor: pointer;
  input { flex-shrink: 0; width: 1.125rem; height: 1.125rem; margin: 0.125rem 0 0; }
`;
const RadioCardBody = styled.span`flex: 1; min-width: 0;`;
const RadioCardTitle = styled.span`display: block; font-size: 0.9375rem; font-weight: 600;`;
const RadioCardText = styled.span`display: block; margin-top: 0.125rem; font-size: 0.8125rem; line-height: 1.45; color: ${({ theme }) => theme.colors.textSecondary};`;
const RadioCardAside = styled.span`font-size: 0.9375rem; font-weight: 600; white-space: nowrap;`;

/** Interruptor (notificaciones). */
export function Switch({ checked, onChange, label, disabled }) {
  return (
    <SwitchTrack role="switch" type="button" aria-checked={checked} aria-label={label} disabled={disabled} onClick={() => onChange(!checked)} $on={checked}>
      <span />
    </SwitchTrack>
  );
}

const SwitchTrack = styled.button`
  flex-shrink: 0;
  position: relative;
  width: 3.25rem;
  height: 2rem;
  border: 0;
  border-radius: ${({ theme }) => theme.radii.pill};
  background: ${({ $on, theme }) => ($on ? theme.colors.primary : theme.colors.sage)};
  transition: background-color 0.15s ease;
  span {
    position: absolute; top: 0.1875rem; left: ${({ $on }) => ($on ? "1.4375rem" : "0.1875rem")};
    width: 1.625rem; height: 1.625rem; border-radius: 50%;
    background: ${({ theme }) => theme.colors.white};
    box-shadow: ${({ theme }) => theme.shadows.control};
    transition: left 0.15s ease;
  }
  &:disabled { opacity: 0.6; }
`;
