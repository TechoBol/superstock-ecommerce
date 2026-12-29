import styled from "styled-components";
import { Check } from "lucide-react";
import { Drawer, CloseButton, OverlayHeader } from "@/components/ui/Overlay";
import { Button } from "@/components/ui/Button";
import { Picture } from "@/components/ui/Picture";
import { useUiStore } from "@/stores/uiStore";
import { useCartStore } from "@/stores/cartStore";
import { useCartActions } from "@/hooks/useCartActions";
import { useAsync } from "@/hooks/useAsync";
import { getProduct } from "@/services/catalogService";
import { ROUTES } from "@/constants/routes";
import { formatBs } from "@/utils/format";

/** Panel que se abre al agregar un producto: resumen del carrito + "Combina con". */
export function MiniCart() {
  const line = useUiStore((s) => s.miniCart);
  const close = useUiStore((s) => s.closeMiniCart);
  const units = useCartStore((s) => s.units());
  const subtotal = useCartStore((s) => s.subtotal());

  return (
    <Drawer open={Boolean(line)} onClose={close} label="Producto agregado al carrito">
      {line && (
        <>
          <OverlayHeader>
            <Title><CheckDot><Check size={16} aria-hidden="true" /></CheckDot>Agregado al carrito</Title>
            <CloseButton onClick={close} />
          </OverlayHeader>
          <Added>
            <Thumb><Picture src={line.image} label={line.imageLabel} radius="1rem" /></Thumb>
            <div>
              <Name>{line.name}</Name>
              <Meta>{line.variant ? `${line.variant} · ` : ""}Cantidad: {line.qty}</Meta>
              <LinePrice>{formatBs(line.price * line.qty)}</LinePrice>
            </div>
          </Added>
          <Totals>
            <span>Tu carrito ({units} {units === 1 ? "unidad" : "unidades"})</span>
            <b>{formatBs(subtotal)}</b>
          </Totals>
          <Ctas>
            <Button to={ROUTES.cart} size="xl" onClick={close}>Ver carrito y pagar</Button>
            <Button variant="outline" size="xl" onClick={close}>Seguir comprando</Button>
          </Ctas>
          <Related slug={line.slug} />
        </>
      )}
    </Drawer>
  );
}

function Related({ slug }) {
  const { data } = useAsync(() => getProduct(slug), [slug]);
  const { addToCart } = useCartActions();
  const items = data?.related?.filter((p) => p.stock > 0).slice(0, 2) ?? [];
  if (!items.length) return null;
  return (
    <Combo>
      <ComboTitle>Combina con</ComboTitle>
      {items.map((p) => (
        <ComboRow key={p.slug}>
          <SmallThumb><Picture src={p.image} label={p.type} radius="0.875rem" /></SmallThumb>
          <div>
            <ComboName>{p.name}</ComboName>
            <ComboPrice>{formatBs(p.price)}</ComboPrice>
          </div>
          <Button size="sm" onClick={() => addToCart(p, { variant: p.variants?.[0] })}>Agregar</Button>
        </ComboRow>
      ))}
    </Combo>
  );
}

const Title = styled.span`display: flex; align-items: center; gap: 0.625rem;`;
const CheckDot = styled.span`
  width: 1.75rem; height: 1.75rem; display: grid; place-items: center;
  border-radius: 50%; background: ${({ theme }) => theme.colors.primaryBg}; color: ${({ theme }) => theme.colors.onPrimary};
`;
const Added = styled.div`
  display: flex; gap: 1rem; padding: 1.5rem;
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
`;
const Thumb = styled.div`flex-shrink: 0; width: 5.5rem; font-size: 0.75rem;`;
const Name = styled.div`font-size: 1rem; font-weight: 600;`;
const Meta = styled.div`margin-top: 0.25rem; font-size: 0.875rem; color: ${({ theme }) => theme.colors.textSecondary};`;
const LinePrice = styled.div`margin-top: 0.5rem; font-size: 1.125rem; font-weight: 700;`;
const Totals = styled.div`
  display: flex; justify-content: space-between; padding: 1.25rem 1.5rem; font-size: 0.9375rem;
  span { color: ${({ theme }) => theme.colors.textSecondary}; }
`;
const Ctas = styled.div`display: flex; flex-direction: column; gap: 0.625rem; padding: 0 1.5rem;`;
const Combo = styled.div`
  flex: 1;
  margin-top: 1.75rem;
  padding: 1.5rem;
  background: ${({ theme }) => theme.colors.surfaceAlt};
`;
const ComboTitle = styled.div`font-size: 0.9375rem; font-weight: 700; margin-bottom: 0.875rem;`;
const ComboRow = styled.div`
  display: flex; align-items: center; gap: 0.875rem;
  > div:nth-child(2) { flex: 1; min-width: 0; }
  & + & { margin-top: 0.875rem; }
`;
const SmallThumb = styled.div`flex-shrink: 0; width: 4rem; font-size: 0.6875rem;`;
const ComboName = styled.div`font-size: 0.875rem; font-weight: 600;`;
const ComboPrice = styled.div`margin-top: 0.125rem; font-size: 0.875rem; font-weight: 700;`;
