import { useEffect, useState } from "react";
import styled from "styled-components";
import { useNavigate, useParams } from "react-router-dom";
import { Expand, ChevronLeft, ChevronRight, PackageCheck, Truck, Store, QrCode, ShieldCheck, MessageSquareText, FileText } from "lucide-react";
import { Main } from "@/components/ui/Layout";
import { Breadcrumbs, Tabs } from "@/components/ui/Navigation";
import { SectionTitle, typeTitle, typeSubsection } from "@/components/ui/Typography";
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
import { useDeliveryEta } from "@/hooks/useDeliveryEta";
import { etaPhrase } from "@/utils/slots";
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
  const { eta } = useDeliveryEta();
  useDocumentTitle(product.name);
  const navigate = useNavigate();
  const { addToCart } = useCartActions();
  const openBranchPicker = useUiStore((s) => s.openBranchPicker);
  const [variant, setVariant] = useState(product.variants?.[0] ?? null);
  const [qty, setQty] = useState(1);
  const [photo, setPhoto] = useState(0);
  const [zoom, setZoom] = useState(false);
  const photoCount = product.gallery.length;
  const go = (step) => setPhoto((i) => (i + step + photoCount) % photoCount);

  // Foto ampliada: ← → pasan de foto
  useEffect(() => {
    if (!zoom || photoCount < 2) return undefined;
    const onKey = (e) => {
      if (e.key === "ArrowLeft") setPhoto((i) => (i - 1 + photoCount) % photoCount);
      if (e.key === "ArrowRight") setPhoto((i) => (i + 1) % photoCount);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [zoom, photoCount]);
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
  // "Comprar ahora": se suma al carrito y va directo a pagar (sin pasar por el carrito)
  const buyNow = () => {
    addToCart(product, { variant, qty, silent: true });
    navigate(ROUTES.checkout);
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
            <Picture src={photoUrl} ratio="1 / 1" radius="3xl" fit="contain" label={`${product.gallery[photo]} · ${product.name}`} />
            {product.badge && <PhotoBadge>{product.badge}</PhotoBadge>}
            <ZoomButton type="button" onClick={() => setZoom(true)}><Expand size={18} aria-hidden="true" />Ampliar</ZoomButton>
            {/* Miniaturas sobre la foto: al hacer clic cambia la principal */}
            {product.gallery.length > 1 && (
              <Thumbs role="group" aria-label="Fotos del producto">
                {product.gallery.map((label, i) => (
                  <Thumb key={`${i}-${label}`} type="button" aria-label={`Ver ${label}`} aria-pressed={i === photo} $active={i === photo} onClick={() => setPhoto(i)}>
                    <Picture src={product.images?.[i]?.url} ratio="1 / 1" radius="0" fit="contain" label={String(i + 1)} />
                  </Thumb>
                ))}
              </Thumbs>
            )}
          </MainPhoto>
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
                      : eta
                        ? `Si lo pides ahora, te llega ${etaPhrase(eta)} desde ${store.branchName ?? "la sucursal"} (hasta ${store.shippingRadiusKm} km). `
                        : `Envío desde ${store.branchName ?? "la sucursal"} (hasta ${store.shippingRadiusKm} km). `}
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
          {photoCount > 1 ? `Foto ${photo + 1} de ${photoCount}` : product.gallery[photo]}
          <CloseButton onClick={() => setZoom(false)} />
        </OverlayHeader>
        <ZoomBody>
          <ZoomStage>
            <Picture src={photoUrl} ratio="4 / 3" radius="xl" fit="contain" label={`${product.gallery[photo]} · ${product.name}`} />
            {photoCount > 1 && (
              <>
                <ZoomArrow type="button" $side="left" aria-label="Foto anterior" onClick={() => go(-1)}><ChevronLeft size={22} /></ZoomArrow>
                <ZoomArrow type="button" $side="right" aria-label="Foto siguiente" onClick={() => go(1)}><ChevronRight size={22} /></ZoomArrow>
              </>
            )}
          </ZoomStage>
          {photoCount > 1 && (
            <ZoomThumbs role="group" aria-label="Fotos del producto ampliadas">
              {product.gallery.map((label, i) => (
                <Thumb key={`${i}-${label}`} type="button" aria-label={`Ver ${label}`} aria-pressed={i === photo} $active={i === photo} onClick={() => setPhoto(i)}>
                  <Picture src={product.images?.[i]?.url} ratio="1 / 1" radius="0" fit="contain" label={String(i + 1)} />
                </Thumb>
              ))}
            </ZoomThumbs>
          )}
        </ZoomBody>
      </Modal>
    </Main>
  );
}

const Top = styled.div`
  display: flex; flex-wrap: wrap; gap: 4rem; align-items: flex-start;
  margin-top: 1.75rem;
  ${({ theme }) => theme.media.mobile} { gap: 2rem; margin-top: 1.25rem; }
`;
/* En computadora las dos columnas son "sticky": la más corta (galería o
   información de compra) queda fija mientras se recorre la otra */
const stickyColumn = ({ theme }) => `
  ${theme.media.desktop} {
    position: sticky;
    top: calc(${theme.layout.headerHeight} + 1.5rem);
  }
`;
const Gallery = styled.div`
  flex: 1 1 30rem; min-width: 0;
  ${stickyColumn}
`;
const MainPhoto = styled.div`position: relative; font-size: 0.9375rem;`;
const PhotoBadge = styled(Badge)`
  position: absolute; top: 1.125rem; left: 1.125rem;
  padding: 0.375rem 0.75rem; font-size: 0.8125rem;
`;
const ZoomButton = styled.button`
  position: absolute; right: 1rem; top: 1rem;
  display: inline-flex; align-items: center; gap: 0.5rem;
  height: 2.75rem; padding: 0 1rem;
  border: 0; border-radius: ${({ theme }) => theme.radii.pill};
  background: ${({ theme }) => theme.colors.bg};
  box-shadow: 0 0 0 1px ${({ theme }) => theme.colors.borderSoft};
  font-size: 0.875rem; font-weight: 500;
`;
/* Tira de miniaturas flotando abajo, al centro de la foto principal */
const Thumbs = styled.div`
  position: absolute; left: 50%; bottom: 1rem; transform: translateX(-50%);
  max-width: calc(100% - 2rem);
  display: flex; gap: 0.375rem;
  padding: 0.3125rem;
  overflow-x: auto;
  scrollbar-width: none;
  &::-webkit-scrollbar { display: none; }
  border-radius: ${({ theme }) => theme.radii.xl};
  background: ${({ theme }) => theme.colors.headerGlass};
  backdrop-filter: blur(12px);
  box-shadow: ${({ theme }) => theme.shadows.control};
  ${({ theme }) => theme.media.mobile} { bottom: 0.75rem; gap: 0.3125rem; }
`;
const Thumb = styled.button`
  flex: none;
  width: 2.75rem;
  padding: 0;
  overflow: hidden;
  cursor: pointer;
  border-radius: ${({ theme }) => theme.radii.sm};
  border: 2px solid ${({ $active, theme }) => ($active ? theme.colors.primary : "transparent")};
  background: ${({ theme }) => theme.colors.bg};
  font-size: 0.75rem;
  opacity: ${({ $active }) => ($active ? 1 : 0.7)};
  transition: opacity 0.15s ease, border-color 0.15s ease;
  &:hover { opacity: 1; }
  &:focus-visible { outline: 2px solid ${({ theme }) => theme.colors.primary}; outline-offset: 2px; }
  ${({ theme }) => theme.media.mobile} { width: 2.375rem; }
`;
const Info = styled.div`flex: 1 1 27.5rem; min-width: 0; ${stickyColumn}`;
const OfferNote = styled.p`
  margin-top: 0.5rem;
  font-size: 0.875rem; font-weight: 600;
  color: ${({ theme }) => theme.colors.primary};
`;
const Brand = styled.p`
  font-size: 0.75rem; font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase;
  color: ${({ theme }) => theme.colors.primary};
`;
const Name = styled.h1`
  margin-top: 0.625rem;
  ${typeTitle}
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
  background: ${({ theme }) => theme.colors.bg};
  font-size: 0.9375rem; font-weight: 500;
`;
const StockBox = styled.div`
  display: flex; gap: 0.75rem;
  margin-top: 1.625rem; padding: 1.125rem 1.25rem;
  border-radius: ${({ theme }) => theme.radii.lg};
  background: ${({ theme }) => theme.colors.surfaceAlt};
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
/* Beneficios en dos columnas, texto chico y sin cajas */
const Perks = styled.ul`
  display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 1rem 1.5rem;
  margin-top: 2rem; padding: 1.5rem 0 0;
  border-top: 1px solid ${({ theme }) => theme.colors.borderSoft};
  list-style: none;
  li { display: flex; align-items: flex-start; gap: 0.625rem; font-size: 0.875rem; line-height: 1.4; color: ${({ theme }) => theme.colors.textSecondary}; }
  svg { flex-shrink: 0; color: ${({ theme }) => theme.colors.primary}; }
  ${({ theme }) => theme.media.mobile} { grid-template-columns: minmax(0, 1fr); }
`;
const TabsWrap = styled.div`margin-top: 6rem; ${({ theme }) => theme.media.mobile} { margin-top: 4rem; }`;
const Details = styled.div`
  display: flex; flex-wrap: wrap; gap: 4rem; margin-top: 2.5rem;
  > div { flex: 1 1 26.25rem; min-width: 0; }
  h2 { ${typeSubsection} }
  p { margin-top: 1rem; font-size: 1.0625rem; line-height: 1.65; color: ${({ theme }) => theme.colors.textSecondary}; }
`;
const Specs = styled.dl`
  margin: 0.5rem 0 0;
  > div { display: flex; justify-content: space-between; gap: 1rem; padding: 1rem 0; border-bottom: 1px solid ${({ theme }) => theme.colors.borderSoft}; font-size: 0.9375rem; }
  dt { color: ${({ theme }) => theme.colors.textSecondary}; }
  dd { margin: 0; font-weight: 500; text-align: right; }
`;
const Related = styled.section`margin-top: 7rem; ${({ theme }) => theme.media.mobile} { margin-top: 4.5rem; }`;
const RelatedHead = styled.div`
  display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 0.75rem;
  margin-bottom: 2rem;
`;
const ZoomBody = styled.div`padding: 1.5rem; font-size: 1rem;`;
const ZoomStage = styled.div`position: relative;`;
const ZoomArrow = styled.button`
  position: absolute; top: 50%; transform: translateY(-50%);
  ${({ $side }) => ($side === "left" ? "left: 0.75rem;" : "right: 0.75rem;")}
  width: 2.75rem; height: 2.75rem; display: grid; place-items: center;
  border: 0; border-radius: 50%; cursor: pointer;
  background: ${({ theme }) => theme.colors.headerGlass};
  color: ${({ theme }) => theme.colors.ink};
  box-shadow: ${({ theme }) => theme.shadows.control};
  backdrop-filter: blur(12px);
  &:hover { background: ${({ theme }) => theme.colors.bg}; }
  &:focus-visible { outline: 2px solid ${({ theme }) => theme.colors.primary}; outline-offset: 2px; }
  ${({ theme }) => theme.media.mobile} { width: 2.375rem; height: 2.375rem; }
`;
/* En la foto ampliada las miniaturas van debajo (no tapan la foto) */
const ZoomThumbs = styled.div`
  display: flex; justify-content: safe center; gap: 0.5rem;
  margin-top: 1rem;
  overflow-x: auto;
  padding: 0.125rem;
  scrollbar-width: none;
  &::-webkit-scrollbar { display: none; }
`;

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
