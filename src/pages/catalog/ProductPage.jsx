import { useState } from "react";
import styled from "styled-components";
import { useNavigate, useParams } from "react-router-dom";
import { Expand, PackageCheck, Truck, Store, QrCode, ShieldCheck, MessageSquareText, FileText } from "lucide-react";
import { Main } from "@/components/ui/Layout";
import { Breadcrumbs, Tabs } from "@/components/ui/Navigation";
import { SectionTitle } from "@/components/ui/Typography";
import { Button, TextLink, LinkButton } from "@/components/ui/Button";
import { Picture } from "@/components/ui/Picture";
import { Badge, PageLoader, EmptyState } from "@/components/ui/Feedback";
import { QtyStepper } from "@/components/ui/QtyStepper";
import { Modal, CloseButton, OverlayHeader } from "@/components/ui/Overlay";
import { FavoriteButton } from "@/components/product/FavoriteButton";
import { ShareButton } from "@/components/product/ShareButton";
import { ProductCard } from "@/components/product/ProductCard";
import { ProductGrid } from "@/components/product/ProductGrid";
import { Price } from "@/components/product/Price";
import { StockAlertButton } from "@/components/product/StockAlertButton";
import { useAsync } from "@/hooks/useAsync";
import { useCartActions } from "@/hooks/useCartActions";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { getProduct } from "@/services/catalogService";
import { useUiStore } from "@/stores/uiStore";
import { useCategory } from "@/hooks/useCategories";
import { ROUTES } from "@/constants/routes";
import { useStoreInfo } from "@/hooks/useStoreInfo";
import { formatBs } from "@/utils/format";
import NotFoundPage from "@/pages/errors/NotFoundPage";

export default function ProductPage() {
  const { slug } = useParams();
  const { data, loading, error } = useAsync(() => getProduct(slug), [slug]);
  if (loading && !data) return <PageLoader />;
  if (error) throw error;
  if (!data) return <NotFoundPage />;
  return <ProductDetail key={slug} product={data.product} related={data.related} />;
}

function ProductDetail({ product, related }) {
  const store = useStoreInfo();
  useDocumentTitle(product.name);
  const navigate = useNavigate();
  const { addToCart } = useCartActions();
  const openBranchPicker = useUiStore((s) => s.openBranchPicker);
  const [variant, setVariant] = useState(product.variants?.[0] ?? null);
  const [qty, setQty] = useState(1);
  const [photo, setPhoto] = useState(0);
  const [zoom, setZoom] = useState(false);
  const [tab, setTab] = useState("desc");
  const [added, setAdded] = useState(false);

  const category = useCategory(product.category);
  const price = variant?.price ?? product.price;
  // Con variantes del backend cada una es un producto con su propio stock
  const stock = variant?.stock ?? product.stock;
  const soldOut = stock <= 0;
  // Fotos reales (backend) o solo etiquetas (demo)
  const photoUrl = product.images?.[photo]?.url ?? product.image;

  const add = () => {
    addToCart(product, { variant, qty });
    setAdded(true);
  };
  const buyNow = () => {
    addToCart(product, { variant, qty, silent: true });
    navigate(ROUTES.cart);
  };

  return (
    <Main>
      <Breadcrumbs
        items={[
          { label: "Inicio", to: ROUTES.home },
          { label: category?.longName ?? category?.name, to: ROUTES.category(product.category) },
          { label: product.type, to: `${ROUTES.category(product.category)}?type=${encodeURIComponent(product.type)}` },
          { label: product.name },
        ]}
      />

      <Top>
        <Gallery>
          <MainPhoto>
            <Picture src={photoUrl} ratio="1 / 1" radius="3xl" label={`${product.gallery[photo]} · ${product.name}`} />
            {product.badge && <PhotoBadge>{product.badge}</PhotoBadge>}
            <ZoomButton type="button" onClick={() => setZoom(true)}><Expand size={18} aria-hidden="true" />Ampliar</ZoomButton>
          </MainPhoto>
          <Thumbs>
            {product.gallery.map((label, i) => (
              <Thumb key={`${i}-${label}`} type="button" aria-label={`Ver ${label}`} aria-pressed={i === photo} $active={i === photo} onClick={() => setPhoto(i)}>
                <Picture src={product.images?.[i]?.url} ratio="1 / 1" radius="0" label={label} />
              </Thumb>
            ))}
          </Thumbs>
        </Gallery>

        <Info>
          <Brand>{[product.brand, product.type].filter(Boolean).join(" · ")}</Brand>
          <Name>{product.name}</Name>
          <Code>Código: {product.code}</Code>
          <PriceRow>
            <Price price={price} oldPrice={variant ? null : product.oldPrice} size="lg" />
            <span>por unidad</span>
          </PriceRow>
          <Small>Precio con factura incluida</Small>
          {product.offer && !variant && (
            <OfferNote>
              {product.offer.name} · hasta el {new Date(product.offer.endsAt).toLocaleDateString("es-BO", { day: "numeric", month: "long" })}
            </OfferNote>
          )}

          {product.variants && (
            <Variants>
              <legend>Presentación: <span>{variant.name}</span></legend>
              <div>
                {product.variants.map((v) => (
                  <VariantBtn key={v.id} type="button" aria-pressed={v.id === variant.id} $active={v.id === variant.id} onClick={() => { setVariant(v); setAdded(false); }}>
                    {v.name} · {formatBs(v.price)}
                  </VariantBtn>
                ))}
              </div>
            </Variants>
          )}

          <StockBox $out={soldOut}>
            <PackageCheck size={22} aria-hidden="true" />
            <div>
              {soldOut ? (
                <>
                  <b>Agotado en {store.branchName ?? "esta sucursal"}</b><br />
                  {product.stockElsewhere > 0 ? (
                    <span>Hay stock en otra sucursal. <LinkButton onClick={openBranchPicker}>Cambiar sucursal</LinkButton></span>
                  ) : (
                    <span>Te avisamos por correo apenas vuelva a la tienda.</span>
                  )}
                </>
              ) : (
                <>
                  <b>En stock · {stock} {stock === 1 ? "unidad" : "unidades"}</b><br />
                  <span>
                    {product.heavy
                      ? "Equipo pesado: coordinamos el día de entrega por WhatsApp. "
                      : `Pide antes de las ${store.cutoffHour} y te llega hoy desde ${store.branchName ?? "la sucursal"} (hasta ${store.shippingRadiusKm} km). `}
                  </span>
                  <LinkButton onClick={openBranchPicker}>Cambiar sucursal</LinkButton>
                </>
              )}
            </div>
          </StockBox>

          {!soldOut && (
            <QtyBlock>
              <b>Cantidad</b>
              <div>
                <QtyStepper size="lg" value={qty} max={stock} onChange={(n) => { setQty(n); setAdded(false); }} />
                <span>Total: <b>{formatBs(price * qty)}</b></span>
              </div>
            </QtyBlock>
          )}

          <Ctas>
            {soldOut ? (
              <StockAlertButton slug={product.slug} />
            ) : (
              <>
                <Button size="xl" grow="1 1 12.5rem" onClick={add}>{added ? "Agregado al carrito ✓" : "Agregar al carrito"}</Button>
                <Button size="xl" variant="outline" grow="1 1 10rem" onClick={buyNow}>Comprar ahora</Button>
              </>
            )}
            <FavoriteButton product={product} variant="bordered" />
            <ShareButton product={product} price={price} />
          </Ctas>

          <Perks>
            <li><Truck size={20} aria-hidden="true" />Envío a domicilio hasta {store.shippingRadiusKm} km</li>
            <li><Store size={20} aria-hidden="true" />Retiro gratis en tienda en {store.pickupReadyHours} horas</li>
            <li><QrCode size={20} aria-hidden="true" />Paga con QR desde la app de tu banco</li>
            <li><ShieldCheck size={20} aria-hidden="true" />Garantía de 1 año</li>
          </Perks>
        </Info>
      </Top>

      <TabsWrap>
        <Tabs
          label="Información del producto"
          value={tab}
          onChange={setTab}
          tabs={[
            { value: "desc", label: "Descripción y especificaciones" },
            { value: "rev", label: `Reseñas (${product.reviews.length})` },
          ]}
        />
      </TabsWrap>

      {tab === "desc" ? (
        <Details>
          <div>
            <h2>Descripción</h2>
            {product.description.map((p) => <p key={p}>{p}</p>)}
          </div>
          <div>
            <h2>Especificaciones</h2>
            <Specs>
              {product.specs.map(([k, v]) => (
                <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
              ))}
            </Specs>
            {product.datasheet && (
              <Datasheet href={product.datasheet} target="_blank" rel="noreferrer">
                <FileText size={18} aria-hidden="true" />
                Descargar ficha técnica (PDF)
              </Datasheet>
            )}
          </div>
        </Details>
      ) : (
        <EmptyState compact icon={MessageSquareText} title="Todavía no hay reseñas." actions={<Button variant="outline" to={ROUTES.accountOrders}>Escribir una reseña</Button>}>
          Si compraste este producto, cuéntanos cómo te fue. Tu opinión ayuda a otros clientes.
        </EmptyState>
      )}

      {related.length > 0 && (
        <Related>
          <RelatedHead>
            <SectionTitle>También te puede interesar.</SectionTitle>
            <TextLink to={ROUTES.category(product.category)}>Ver más ›</TextLink>
          </RelatedHead>
          <ProductGrid>{related.map((p) => <ProductCard key={p.slug} product={p} />)}</ProductGrid>
        </Related>
      )}

      <Modal open={zoom} onClose={() => setZoom(false)} label={`Foto de ${product.name}`} width="56rem">
        <OverlayHeader>
          {product.gallery[photo]}
          <CloseButton onClick={() => setZoom(false)} />
        </OverlayHeader>
        <ZoomBody>
          <Picture src={photoUrl} ratio="4 / 3" radius="xl" label={`${product.gallery[photo]} · ${product.name}`} />
        </ZoomBody>
      </Modal>
    </Main>
  );
}

const Top = styled.div`
  display: flex; flex-wrap: wrap; gap: 3.5rem; align-items: flex-start;
  margin-top: 1.75rem;
  ${({ theme }) => theme.media.mobile} { gap: 2rem; margin-top: 1.25rem; }
`;
const Gallery = styled.div`flex: 1 1 30rem; min-width: 0;`;
const MainPhoto = styled.div`position: relative; font-size: 0.9375rem;`;
const PhotoBadge = styled(Badge)`
  position: absolute; top: 1.125rem; left: 1.125rem;
  padding: 0.375rem 0.75rem; font-size: 0.8125rem;
`;
const ZoomButton = styled.button`
  position: absolute; right: 1rem; bottom: 1rem;
  display: inline-flex; align-items: center; gap: 0.5rem;
  height: 2.75rem; padding: 0 1rem;
  border: 0; border-radius: ${({ theme }) => theme.radii.pill};
  background: ${({ theme }) => theme.colors.white};
  font-size: 0.875rem; font-weight: 500;
`;
const Thumbs = styled.div`
  display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 0.75rem;
  margin-top: 0.75rem;
`;
const Thumb = styled.button`
  padding: 0;
  overflow: hidden;
  border-radius: ${({ theme }) => theme.radii.lg};
  border: ${({ $active, theme }) => ($active ? `2px solid ${theme.colors.primary}` : `1px solid ${theme.colors.border}`)};
  background: ${({ theme }) => theme.colors.surface};
  font-size: 0.8125rem;
`;
const Info = styled.div`flex: 1 1 27.5rem; min-width: 0;`;
const OfferNote = styled.p`
  margin-top: 0.5rem;
  font-size: 0.875rem; font-weight: 600;
  color: ${({ theme }) => theme.colors.primary};
`;
const Brand = styled.p`font-size: 0.875rem; font-weight: 600; color: ${({ theme }) => theme.colors.primary};`;
const Name = styled.h1`
  margin-top: 0.5rem;
  font-size: 2.75rem; line-height: 1.08; font-weight: 700; letter-spacing: -0.04em;
  ${({ theme }) => theme.media.mobile} { font-size: 2rem; }
`;
const Code = styled.p`margin-top: 0.5rem; font-size: 0.875rem; color: ${({ theme }) => theme.colors.textSecondary};`;
const PriceRow = styled.div`
  display: flex; align-items: baseline; gap: 0.625rem; margin-top: 1.375rem;
  > span:last-child { font-size: 0.9375rem; color: ${({ theme }) => theme.colors.textSecondary}; }
`;
const Small = styled.p`margin-top: 0.25rem; font-size: 0.875rem; color: ${({ theme }) => theme.colors.textSecondary};`;
const Variants = styled.fieldset`
  margin-top: 1.625rem;
  legend { font-size: 0.9375rem; font-weight: 600; span { font-weight: 400; color: ${({ theme }) => theme.colors.textSecondary}; } }
  > div { display: flex; flex-wrap: wrap; gap: 0.625rem; margin-top: 0.75rem; }
`;
const VariantBtn = styled.button`
  min-height: 3rem; padding: 0 1.25rem;
  border-radius: ${({ theme }) => theme.radii.md};
  border: ${({ $active, theme }) => ($active ? `2px solid ${theme.colors.primary}` : `1px solid ${theme.colors.sage}`)};
  background: ${({ theme }) => theme.colors.white};
  font-size: 0.9375rem; font-weight: 500;
`;
const StockBox = styled.div`
  display: flex; gap: 0.75rem;
  margin-top: 1.375rem; padding: 1rem 1.125rem;
  border-radius: ${({ theme }) => theme.radii.lg};
  background: ${({ theme, $out }) => ($out ? theme.colors.surfaceAlt : theme.colors.surface)};
  font-size: 0.9375rem; line-height: 1.5;
  > svg { flex-shrink: 0; color: ${({ theme }) => theme.colors.primary}; }
  b { font-weight: 600; }
  span { color: ${({ theme }) => theme.colors.textSecondary}; }
  a { font-weight: 600; }
`;
const QtyBlock = styled.div`
  margin-top: 1.375rem;
  > b { font-size: 0.9375rem; font-weight: 600; }
  > div { display: flex; flex-wrap: wrap; align-items: center; gap: 1rem; margin-top: 0.625rem; }
  span { font-size: 0.9375rem; color: ${({ theme }) => theme.colors.textSecondary}; b { color: ${({ theme }) => theme.colors.ink}; } }
`;
const Ctas = styled.div`display: flex; flex-wrap: wrap; gap: 0.75rem; margin-top: 1.5rem;`;
const Perks = styled.ul`
  display: flex; flex-direction: column; gap: 0.75rem;
  margin-top: 1.625rem; padding: 1.375rem 0 0;
  border-top: 1px solid ${({ theme }) => theme.colors.border};
  list-style: none;
  li { display: flex; align-items: center; gap: 0.75rem; font-size: 0.9375rem; }
  svg { color: ${({ theme }) => theme.colors.primary}; }
`;
const TabsWrap = styled.div`margin-top: 4.5rem;`;
const Details = styled.div`
  display: flex; flex-wrap: wrap; gap: 3.5rem; margin-top: 2.25rem;
  > div { flex: 1 1 26.25rem; }
  h2 { font-size: 1.75rem; font-weight: 700; letter-spacing: -0.03em; }
  p { margin-top: 1rem; font-size: 1rem; line-height: 1.65; color: ${({ theme }) => theme.colors.primary}; }
`;
const Specs = styled.dl`
  margin: 0.5rem 0 0;
  > div { display: flex; justify-content: space-between; gap: 1rem; padding: 0.875rem 0; border-bottom: 1px solid ${({ theme }) => theme.colors.border}; font-size: 0.9375rem; }
  dt { color: ${({ theme }) => theme.colors.textSecondary}; }
  dd { margin: 0; font-weight: 500; text-align: right; }
`;
const Related = styled.section`margin-top: 6rem;`;
const RelatedHead = styled.div`
  display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 0.75rem;
  margin-bottom: 2rem;
`;
const ZoomBody = styled.div`padding: 1.5rem; font-size: 1rem;`;

const Datasheet = styled.a`
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  margin-top: 1.25rem;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.primary};
  text-decoration: none;
  &:hover { text-decoration: underline; }
`;
