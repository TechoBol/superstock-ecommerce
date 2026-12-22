import styled from "styled-components";
import { Minus, Plus } from "lucide-react";

/** Selector − 1 + (píldora con borde). size: md (44) | lg (48) */
export function QtyStepper({ value, onChange, min = 1, max = 99, size = "md", label = "" }) {
  const name = label ? ` de ${label}` : "";
  return (
    <Box $size={size}>
      <Step aria-label={`Quitar uno${name}`} disabled={value <= min} onClick={() => onChange(Math.max(min, value - 1))} $size={size}>
        <Minus size={18} aria-hidden="true" />
      </Step>
      <Value aria-live="polite">{value}</Value>
      <Step aria-label={`Agregar uno${name}`} disabled={value >= max} onClick={() => onChange(Math.min(max, value + 1))} $size={size}>
        <Plus size={18} aria-hidden="true" />
      </Step>
    </Box>
  );
}

const h = ({ $size }) => ($size === "lg" ? "3rem" : "2.75rem");

const Box = styled.div`
  display: inline-flex;
  align-items: center;
  height: ${h};
  border: 1px solid ${({ theme }) => theme.colors.sage};
  border-radius: ${({ theme }) => theme.radii.pill};
`;
const Step = styled.button.attrs({ type: "button" })`
  width: ${h};
  height: calc(${h} - 2px);
  display: grid;
  place-items: center;
  border: 0;
  border-radius: ${({ theme }) => theme.radii.pill};
  background: transparent;
  color: ${({ theme }) => theme.colors.ink};
  &:disabled { opacity: 0.35; }
`;
const Value = styled.span`
  min-width: 2rem;
  text-align: center;
  font-size: 1rem;
  font-weight: 600;
`;
