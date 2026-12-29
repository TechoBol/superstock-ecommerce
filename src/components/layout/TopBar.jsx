import styled from "styled-components";
import { MapPin, ChevronDown } from "lucide-react";
import { useUiStore } from "@/stores/uiStore";
import { useStoreInfo } from "@/hooks/useStoreInfo";

/** Barra verde oscura: sucursal desde la que compras + beneficios. */
export function TopBar() {
  const store = useStoreInfo();
  const openBranchPicker = useUiStore((s) => s.openBranchPicker);
  return (
    <Bar>
      <ZoneLink type="button" onClick={openBranchPicker} aria-haspopup="dialog">
        <MapPin size={14} aria-hidden="true" />
        Comprando en: {store.branchName ?? "elige tu sucursal"}
        <ChevronDown size={14} aria-hidden="true" />
      </ZoneLink>
      <Perks>Envío hasta {store.shippingRadiusKm} km · Paga con QR en segundos · Retiro gratis en tienda</Perks>
    </Bar>
  );
}

const Bar = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 0.25rem 0.875rem;
  padding: 0.375rem 1rem;
  background: ${({ theme }) => theme.colors.inkBg};
  color: ${({ theme }) => theme.colors.onDarkStrong};
  font-size: 0.8125rem;
`;
const ZoneLink = styled.button`
  border: 0;
  display: inline-flex;
  align-items: center;
  gap: 0.375rem;
  min-height: 2rem;
  padding: 0 0.75rem;
  border-radius: ${({ theme }) => theme.radii.pill};
  background: ${({ theme }) => theme.colors.onDarkGlass};
  color: ${({ theme }) => theme.colors.onPrimary};
  font-weight: 600;
  &:hover { color: ${({ theme }) => theme.colors.onPrimary}; background: ${({ theme }) => theme.colors.onDarkGlassHover}; }
`;
const Perks = styled.span`
  ${({ theme }) => theme.media.mobile} { display: none; }
`;
