import styled from "styled-components";
import { Link } from "react-router-dom";
import { Picture } from "@/components/ui/Picture";
import { Badge } from "@/components/ui/Feedback";
import { Button } from "@/components/ui/Button";
import { FavoriteButton } from "./FavoriteButton";
import { Price } from "./Price";
import { useCartActions } from "@/hooks/useCartActions";
import { ROUTES } from "@/constants/routes";
import { discountPercent } from "@/utils/format";

/**
 * Tarjeta de producto (rejillas de categoría, inicio, búsqueda, favoritos).
 * layout "inline": precio y botón "Agregar" en la misma fila (por defecto)
 * layout "stacked": botón "Agregar al carrito" a lo ancho (ofertas, favoritos)
 * eyebrow: texto sobre el nombre (por defecto "Marca · Tipo")
 * footer: contenido extra bajo el precio (barra de stock, "Guardado el…")
 */
export function ProductCard({ product, layout = "inline", eyebrow, footer, showDiscount }) {
  const { addToCart } = useCartActions();
  const soldOut = product.stock <= 0;
  const off = discountPercent(product.price, product.oldPrice);
  const badge = showDiscount && off ? `-${off}%` : product.badge ?? (off ? `-${off}%` : null);
  const href = ROUTES.product(product.slug);
  // Con variantes hay que elegir una en el detalle
  const onAdd = () => addToCart(product, { variant: product.variants?.[0] });

  return (
    <Card>
      <Media>
        <Link to={href} tabIndex={-1} aria-hidden="true">
          <Picture src={product.image} label={product.imageLabel} />
        </Link>
        {soldOut ? (
          <TopBadge $tone="muted">Agotado</TopBadge>
        ) : (
          badge && <TopBadge $tone={badge.startsWith("-") ? "dark" : "light"}>{badge}</TopBadge>
        )}
        <FavoriteButton product={product} />
      </Media>
      <Eyebrow>{eyebrow ?? product.eyebrow}</Eyebrow>
      <Name $stacked={layout === "stacked"}>
        <Link to={href}>{product.name}</Link>
      </Name>

      {layout === "inline" ? (
        <InlineRow>
          <Price price={product.price} oldPrice={product.oldPrice} />
          <Button size="sm" onClick={onAdd} disabled={soldOut} aria-label={`Agregar ${product.name} al carrito`}>
            {soldOut ? "Agotado" : "Agregar"}
          </Button>
        </InlineRow>
      ) : (
        <>
          <PriceRow>
            <Price price={product.price} oldPrice={product.oldPrice} />
          </PriceRow>
          {footer}
          <StackedAction>
            <Button block onClick={onAdd} disabled={soldOut}>
              {soldOut ? "Agotado" : "Agregar al carrito"}
            </Button>
          </StackedAction>
        </>
      )}
      {layout === "inline" && footer}
    </Card>
  );
}

const Card = styled.article`
  display: flex;
  flex-direction: column;
  min-width: 0;
`;
const Media = styled.div`
  position: relative;
  a { display: block; }
  img { transition: transform 0.25s ease; }
  &:hover img { transform: scale(1.03); }
`;
const TopBadge = styled(Badge)`
  position: absolute;
  top: 0.875rem;
  left: 0.875rem;
`;
const Eyebrow = styled.p`
  margin-top: 1rem;
  font-size: 0.8125rem;
  color: ${({ theme }) => theme.colors.textSecondary};
`;
const Name = styled.h3`
  margin-top: 0.25rem;
  font-size: 1.0625rem;
  font-weight: 600;
  line-height: 1.3;
  min-height: ${({ $stacked }) => ($stacked ? "2.75rem" : "auto")};
  a { color: ${({ theme }) => theme.colors.ink}; }
  a:hover { color: ${({ theme }) => theme.colors.primary}; }
`;
const InlineRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  margin-top: auto;
  padding-top: 0.875rem;
`;
const PriceRow = styled.div`margin-top: 0.625rem;`;
const StackedAction = styled.div`margin-top: auto; padding-top: 0.875rem;`;

/** Barra "Quedan 6 unidades" de las ofertas. */
export function StockMeter({ stock, max = 40 }) {
  const pct = Math.max(6, Math.min(100, (stock / max) * 100));
  return (
    <Meter>
      <Track aria-hidden="true"><Fill style={{ width: `${pct}%` }} /></Track>
      <MeterText>{stock <= 5 ? `¡Últimas ${stock} unidades!` : `Quedan ${stock} unidades`}</MeterText>
    </Meter>
  );
}

const Meter = styled.div`margin-top: 0.75rem;`;
const Track = styled.div`
  height: 0.375rem;
  border-radius: ${({ theme }) => theme.radii.pill};
  background: ${({ theme }) => theme.colors.borderSoft};
  overflow: hidden;
`;
const Fill = styled.div`
  height: 100%;
  border-radius: ${({ theme }) => theme.radii.pill};
  background: ${({ theme }) => theme.colors.primary};
`;
const MeterText = styled.p`
  margin-top: 0.375rem;
  font-size: 0.8125rem;
  color: ${({ theme }) => theme.colors.textSecondary};
`;
