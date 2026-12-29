import styled from "styled-components";
import { Link } from "react-router-dom";
import { Search, QrCode, Truck } from "lucide-react";
import { Container, Band } from "@/components/ui/Layout";
import { SectionTitle, SectionLead } from "@/components/ui/Typography";
import { Button, TextLink } from "@/components/ui/Button";
import { Picture } from "@/components/ui/Picture";
import { Reveal } from "@/components/ui/Reveal";
import { ProductCard } from "@/components/product/ProductCard";
import { ProductGrid, ProductGridSkeleton } from "@/components/product/ProductGrid";
import { useAsync } from "@/hooks/useAsync";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { useCategories, categoryLabel } from "@/hooks/useCategories";
import { getHome, getBanners } from "@/services/catalogService";
import { BannerCarousel } from "@/components/home/BannerCarousel";
import { ROUTES } from "@/constants/routes";
import { useStoreInfo } from "@/hooks/useStoreInfo";

// Los beneficios (envío, retiro gratis, QR) ya están en la franja de arriba:
// acá se cuentan una sola vez, como los tres pasos para comprar.
const steps = (store) => [
  { icon: Search, title: "Elige tus productos", text: `Precio y stock al día de ${store.branchName ?? "la sucursal más cercana a ti"}.` },
  { icon: QrCode, title: "Paga con QR", text: "Escanea desde la app de tu banco y recibe tu factura al instante." },
  { icon: Truck, title: "Recibe o recoge", text: `Te lo llevamos hasta ${store.shippingRadiusKm} km, o lo retiras gratis en tienda en ${store.pickupReadyHours} horas.` },
];

export default function HomePage() {
  const store = useStoreInfo();
  const categories = useCategories();
  useDocumentTitle(store.name);
  const { data, loading } = useAsync(getHome, []);
  const { data: banners, loading: loadingBanners } = useAsync(getBanners, []);
  const first = categories?.[0];
  const hasBanners = banners?.length > 0;
  const hasDeals = data?.deals?.length > 0;

  return (
    <main>
      {/* El nombre de la tienda ya está en el encabezado: el título queda solo
          para lectores de pantalla y buscadores */}
      <h1 className="sr-only">{store.name}</h1>
      {hasBanners && <BannerCarousel banners={banners} />}
      {/* Sin banners activos: una introducción corta para que el inicio no empiece vacío */}
      {!hasBanners && !loadingBanners && (
        <Band $tone="alt">
          <Container>
            <Intro>
              Compra en línea con el stock de {store.branchName ?? "la sucursal más cercana"}. Pagas con QR y te lo llevamos o lo
              retiras en tienda.
            </Intro>
            {first && (
              <IntroCtas>
                <Button size="lg" to={ROUTES.category(first.slug)}>Ver productos</Button>
              </IntroCtas>
            )}
          </Container>
        </Band>
      )}

      {categories?.length > 0 && (
        <Band $tone="plain">
          <Container>
            <Reveal>
              <SectionTitle $center>Compra por marca.</SectionTitle>
              <SectionLead>Las marcas que ya conoces, con el stock de tu sucursal.</SectionLead>
            </Reveal>
            <Reveal delay={120}>
              <Brands>
                {categories.slice(0, 12).map((c) => (
                  <BrandItem key={c.slug} to={ROUTES.category(c.slug)}>
                    <BrandPic>
                      {c.image ? <Picture src={c.image} ratio="1 / 1" radius="xl" /> : <c.Icon size={36} strokeWidth={1.5} aria-hidden="true" />}
                    </BrandPic>
                    <span>{c.name}</span>
                    <small>{c.count} {c.count === 1 ? "producto" : "productos"}</small>
                  </BrandItem>
                ))}
              </Brands>
            </Reveal>
          </Container>
        </Band>
      )}

      {hasDeals && (
        <Band $tone="alt">
          <Container>
            <Reveal>
              <SectionTitle $center>En oferta.</SectionTitle>
              <SectionLead>Precios rebajados por tiempo limitado.</SectionLead>
            </Reveal>
            <Reveal delay={120}>
              <Spaced>
                <ProductGrid>
                  {data.deals.map((p) => <ProductCard key={p.slug} product={p} showDiscount eyebrow={categoryLabel(categories, p.category)} />)}
                </ProductGrid>
              </Spaced>
              <More><TextLink to={ROUTES.offers}>Ver todas las ofertas ›</TextLink></More>
            </Reveal>
          </Container>
        </Band>
      )}

      <Band $tone={hasDeals ? "plain" : "alt"}>
        <Container>
          <Reveal>
            <SectionTitle $center>Lo más vendido.</SectionTitle>
            <SectionLead>Lo que más se llevan nuestros clientes esta semana.</SectionLead>
          </Reveal>
          <Reveal delay={120}>
            <Spaced>
              {loading ? (
                <ProductGridSkeleton count={4} />
              ) : (
                <ProductGrid>
                  {data?.bestSellers.map((p) => <ProductCard key={p.slug} product={p} eyebrow={categoryLabel(categories, p.category)} />)}
                </ProductGrid>
              )}
            </Spaced>
            {first && <More><TextLink to={ROUTES.search("")}>Ver todos los productos ›</TextLink></More>}
          </Reveal>
        </Container>
      </Band>

      <Band $tone={hasDeals ? "alt" : "plain"}>
        <Container>
          <Reveal>
            <SectionTitle $center>Comprar en {store.name} es simple.</SectionTitle>
          </Reveal>
          <Steps>
            {steps(store).map(({ icon: Icon, title, text }, i) => (
              <Reveal key={title} delay={i * 120}>
                <Step>
                  <StepIcon><Icon size={26} strokeWidth={1.7} aria-hidden="true" /></StepIcon>
                  <StepTitle>{title}</StepTitle>
                  <StepText>{text}</StepText>
                </Step>
              </Reveal>
            ))}
          </Steps>
        </Container>
      </Band>
    </main>
  );
}

const Intro = styled.p`
  max-width: 38.75rem;
  margin: 0 auto;
  text-align: center;
  font-size: 1.3125rem;
  line-height: 1.45;
  color: ${({ theme }) => theme.colors.textSecondary};
  ${({ theme }) => theme.media.mobile} { font-size: 1.0625rem; }
`;
const IntroCtas = styled.div`
  display: flex; justify-content: center;
  margin-top: 2rem;
`;
/* Marcas en una fila, sin cajas: imagen + nombre. En el celular se desliza de lado. */
const Brands = styled.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 2rem 2.5rem;
  margin-top: 3rem;
  ${({ theme }) => theme.media.mobile} {
    flex-wrap: nowrap;
    justify-content: flex-start;
    gap: 1.25rem;
    margin: 2.25rem -1rem 0;
    padding: 0 1rem 0.5rem;
    overflow-x: auto;
    scroll-snap-type: x mandatory;
    scrollbar-width: none;
    &::-webkit-scrollbar { display: none; }
  }
`;
const BrandItem = styled(Link)`
  flex: 0 0 7.5rem;
  display: flex; flex-direction: column; align-items: center;
  text-align: center;
  color: ${({ theme }) => theme.colors.ink};
  scroll-snap-align: start;
  /* El nombre no se parte a la mitad: si no entra, termina en "…" */
  span { max-width: 100%; margin-top: 0.875rem; font-size: 0.9375rem; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  small { margin-top: 0.125rem; font-size: 0.8125rem; color: ${({ theme }) => theme.colors.textSecondary}; }
  &:hover { color: ${({ theme }) => theme.colors.ink}; }
  &:hover span { color: ${({ theme }) => theme.colors.primary}; }
  &:hover img { transform: scale(1.05); }
  ${({ theme }) => theme.media.mobile} { flex-basis: 7rem; span { font-size: 0.8125rem; } }
`;
const BrandPic = styled.div`
  width: 6.5rem; height: 6.5rem;
  display: grid; place-items: center;
  border-radius: ${({ theme }) => theme.radii.xl};
  background: ${({ theme }) => theme.colors.surface};
  overflow: hidden;
  svg { color: ${({ theme }) => theme.colors.primary}; }
  > div { width: 100%; }
  img { transition: transform 0.35s ease; }
  ${({ theme }) => theme.media.mobile} { width: 5.5rem; height: 5.5rem; }
`;
const Spaced = styled.div`margin-top: 3rem;`;
const More = styled.div`
  margin-top: 2.5rem;
  text-align: center;
`;
const Steps = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(15rem, 100%), 1fr));
  gap: 2.5rem;
  margin-top: 3.5rem;
`;
const Step = styled.div`text-align: center;`;
const StepIcon = styled.div`
  width: 3.75rem; height: 3.75rem; margin: 0 auto;
  display: grid; place-items: center;
  border-radius: 50%;
  background: ${({ theme }) => theme.colors.bg};
  color: ${({ theme }) => theme.colors.primary};
  box-shadow: 0 0 0 1px ${({ theme }) => theme.colors.borderSoft};
`;
const StepTitle = styled.h3`margin-top: 1.25rem; font-size: 1.1875rem; font-weight: 600;`;
const StepText = styled.p`
  max-width: 18rem; margin: 0.5rem auto 0;
  font-size: 0.9375rem; line-height: 1.55;
  color: ${({ theme }) => theme.colors.textSecondary};
`;
