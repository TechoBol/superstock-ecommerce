import styled from "styled-components";
import { MapPin, ChevronDown } from "lucide-react";
import { useZoneStore } from "@/stores/zoneStore";
import { useUiStore } from "@/stores/uiStore";
import { STORE } from "@/constants/store";

/** Barra verde oscura: zona de entrega + beneficios. */
export function TopBar() {
  const zone = useZoneStore((s) => s.zone);
  const openZonePicker = useUiStore((s) => s.openZonePicker);
  return (
    <Bar>
      <ZoneLink type="button" onClick={openZonePicker} aria-haspopup="dialog">
        <MapPin size={14} aria-hidden="true" />
        Entregar en: {zone?.name ?? "elige tu zona"}
        <ChevronDown size={14} aria-hidden="true" />
      </ZoneLink>
      <Perks>Envío hasta {STORE.shippingRadiusKm} km · Paga con QR en segundos · Retiro gratis en tienda</Perks>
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
  background: ${({ theme }) => theme.colors.ink};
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
  color: ${({ theme }) => theme.colors.white};
  font-weight: 600;
  &:hover { color: ${({ theme }) => theme.colors.white}; background: rgba(238, 240, 229, 0.2); }
`;
const Perks = styled.span`
  ${({ theme }) => theme.media.mobile} { display: none; }
`;
