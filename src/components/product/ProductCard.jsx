import styled, { css } from "styled-components";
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
          <Picture src={product.image} label={product.imageLabel} fit="contain">
            {product.image && product.hoverImage && <HoverPhoto src={product.hoverImage} alt="" loading="lazy" />}
          </Picture>
        </Link>
        {soldOut ? (
          <TopBadge $tone="muted">Agotado</TopBadge>
        ) : (
          badge && <TopBadge $tone={badge.startsWith("-") ? "success" : "light"}>{badge}</TopBadge>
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
          <AddButton size="sm" onClick={onAdd} disabled={soldOut} aria-label={`Agregar ${product.name} al carrito`}>
            {soldOut ? "Agotado" : "Agregar"}
          </AddButton>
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

/* Tarjeta sin caja: foto entera sobre fondo suave, marca, nombre y precio.
   Con mouse, "Agregar" aparece al pasar por la tarjeta (o al llegar con Tab);
   en pantallas táctiles se ve siempre. */
const hoverOnly = "@media (hover: hover) and (pointer: fine)";
const AddButton = styled(Button)``;
const Card = styled.article`
  display: flex;
  flex-direction: column;
  min-width: 0;
  ${hoverOnly} {
    ${AddButton} {
      opacity: 0;
      transform: translateY(0.25rem);
      transition: opacity 0.2s ease, transform 0.2s ease, background-color 0.15s ease;
    }
    &:hover ${AddButton}, &:focus-within ${AddButton} { opacity: 1; transform: none; }
  }
`;
const Media = styled.div`
  position: relative;
  a { display: block; }
  img { transition: transform 0.4s cubic-bezier(0.2, 0.8, 0.2, 1); }
  &:hover img { transform: scale(1.04); }
  @media (prefers-reduced-motion: reduce) { &:hover img { transform: none; } }
`;
/* Segunda foto del producto: aparece al pasar el mouse (solo con mouse) */
const HoverPhoto = styled.img`
  position: absolute;
  inset: 0;
  opacity: 0;
  transition: opacity 0.3s ease, transform 0.4s cubic-bezier(0.2, 0.8, 0.2, 1) !important;
  ${hoverOnly} {
    ${Media}:hover & { opacity: 1; }
  }
`;
const TopBadge = styled(Badge)`
  position: absolute;
  top: 0.875rem;
  left: 0.875rem;
`;
const Eyebrow = styled.p`
  margin-top: 1.125rem;
  font-size: 0.6875rem;
  font-weight: 600;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.colors.textSecondary};
  &:empty { display: none; }
`;
const Name = styled.h3`
  margin-top: 0.375rem;
  font-size: 1rem;
  font-weight: 600;
  line-height: 1.35;
  overflow-wrap: anywhere; /* "(FLEXÓMETRO)5MX19MM" no rompe la grilla */
  /* Siempre dos líneas como máximo: las tarjetas quedan parejas */
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  ${({ $stacked }) => $stacked && css`min-height: 2.7em;`}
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
  /* En el celular la tarjeta es angosta: precio arriba y "Agregar" a todo el ancho */
  ${({ theme }) => theme.media.mobile} {
    flex-direction: column;
    align-items: stretch;
    gap: 0.625rem;
    > button { width: 100%; }
  }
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
  background: ${({ theme }) => theme.colors.primaryBg};
`;
const MeterText = styled.p`
  margin-top: 0.375rem;
  font-size: 0.8125rem;
  color: ${({ theme }) => theme.colors.textSecondary};
`;
