import styled from "styled-components";
import { Link } from "react-router-dom";
import { Truck, Store, QrCode } from "lucide-react";
import { Section, AutoGrid } from "@/components/ui/Layout";
import { SectionTitle } from "@/components/ui/Typography";
import { Button, TextLink } from "@/components/ui/Button";
import { Picture } from "@/components/ui/Picture";
import { ProductCard } from "@/components/product/ProductCard";
import { ProductGrid, ProductGridSkeleton } from "@/components/product/ProductGrid";
import { useAsync } from "@/hooks/useAsync";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { useCategories, categoryLabel } from "@/hooks/useCategories";
import { getHome, getBanners } from "@/services/catalogService";
import { BannerCarousel } from "@/components/home/BannerCarousel";
import { ROUTES } from "@/constants/routes";
import { useStoreInfo } from "@/hooks/useStoreInfo";

const perks = (store) => [
  { icon: Truck, title: `Envío hasta ${store.shippingRadiusKm} km`, text: `Desde ${store.branchName ?? "tu sucursal más cercana"}` },
  { icon: Store, title: "Retiro gratis en tienda", text: `Listo para recoger en ${store.pickupReadyHours} horas` },
  { icon: QrCode, title: "Pago con QR", text: "Rápido y seguro desde tu banco" },
];

const steps = (store) => [
  { title: "Elige tus productos", text: "Precio y stock al día de la sucursal más cercana a ti." },
  { title: "Paga con QR", text: "Escanea desde la app de tu banco y recibe tu factura." },
  { title: "Recibe o recoge", text: `Te lo llevamos hasta ${store.shippingRadiusKm} km o lo retiras gratis en tienda.` },
];

export default function HomePage() {
  const store = useStoreInfo();
  const categories = useCategories();
  useDocumentTitle(store.name);
  const { data, loading } = useAsync(getHome, []);
  const { data: banners } = useAsync(getBanners, []);
  const first = categories?.[0];

  return (
    <main>
      {banners?.length > 0 && <BannerCarousel banners={banners} />}
      <Hero $compact={banners?.length > 0}>
        <HeroTitle>{store.name}</HeroTitle>
        <HeroText>
          Compra en línea con el stock de {store.branchName ?? "la sucursal más cercana"}. Pagas con QR y te lo llevamos o lo
          retiras en tienda.
        </HeroText>
        {first && (
          <HeroCtas>
            <Button size="lg" to={ROUTES.category(first.slug)}>Ver productos</Button>
          </HeroCtas>
        )}
      </Hero>

      <Section $tight>
        <AutoGrid $min="16.25rem" $gap="1rem">
          {perks(store).map(({ icon: Icon, title, text }) => (
            <Perk key={title}>
              <Icon size={26} strokeWidth={1.7} aria-hidden="true" />
              <div>
                <PerkTitle>{title}</PerkTitle>
                <PerkText>{text}</PerkText>
              </div>
            </Perk>
          ))}
        </AutoGrid>
      </Section>

      {categories?.length > 0 && (
        <Section>
          <SectionTitle>Compra por marca.</SectionTitle>
          <Shortcuts>
            {categories.slice(0, 12).map((c) => (
              <Shortcut key={c.slug} to={ROUTES.category(c.slug)}>
                {c.image ? <Picture src={c.image} ratio="1 / 1" radius="lg" /> : <c.Icon size={40} strokeWidth={1.5} aria-hidden="true" />}
                {c.name}
                <small>{c.count} {c.count === 1 ? "producto" : "productos"}</small>
              </Shortcut>
            ))}
          </Shortcuts>
        </Section>
      )}

      {data?.deals?.length > 0 && (
        <Section>
          <TitleRow>
            <SectionTitle>En oferta.</SectionTitle>
            <TextLink to={ROUTES.offers}>Ver todas ›</TextLink>
          </TitleRow>
          <Spaced>
            <ProductGrid>
              {data.deals.map((p) => <ProductCard key={p.slug} product={p} showDiscount eyebrow={categoryLabel(categories, p.category)} />)}
            </ProductGrid>
          </Spaced>
        </Section>
      )}

      <Section>
        <TitleRow>
          <SectionTitle>Lo más vendido.</SectionTitle>
          {first && <TextLink to={ROUTES.search("")}>Ver todo ›</TextLink>}
        </TitleRow>
        <Spaced>
          {loading ? (
            <ProductGridSkeleton count={4} />
          ) : (
            <ProductGrid>
              {data?.bestSellers.map((p) => <ProductCard key={p.slug} product={p} eyebrow={categoryLabel(categories, p.category)} />)}
            </ProductGrid>
          )}
        </Spaced>
      </Section>

      <Section>
        <Centered>
          <SectionTitle>Comprar en {store.name} es simple.</SectionTitle>
          <AutoGrid $min="15rem" $gap="2.5rem">
            {steps(store).map((s, i) => (
              <div key={s.title}>
                <StepNumber>{i + 1}</StepNumber>
                <StepTitle>{s.title}</StepTitle>
                <StepText>{s.text}</StepText>
              </div>
            ))}
          </AutoGrid>
        </Centered>
      </Section>
    </main>
  );
}

const Hero = styled.section`
  padding: ${({ $compact }) => ($compact ? "3.5rem" : "5.5rem")} 1.5rem 0;
  text-align: center;
  ${({ theme }) => theme.media.mobile} { padding: 3rem 1rem 0; }
`;
const HeroTitle = styled.h1`
  max-width: 56.25rem;
  margin: 0.875rem auto 0;
  font-size: ${({ theme }) => theme.font.size.hero};
  font-weight: 700;
  line-height: 1.04;
  letter-spacing: ${({ theme }) => theme.font.tracking.display};
  ${({ theme }) => theme.media.tablet} { font-size: 3.25rem; }
  ${({ theme }) => theme.media.mobile} { font-size: 2.5rem; }
`;
const HeroText = styled.p`
  max-width: 38.75rem;
  margin: 1.375rem auto 0;
  font-size: 1.3125rem;
  line-height: 1.45;
  color: ${({ theme }) => theme.colors.textSecondary};
  ${({ theme }) => theme.media.mobile} { font-size: 1.0625rem; }
`;
const HeroCtas = styled.div`
  display: flex; flex-wrap: wrap; justify-content: center; gap: 0.875rem;
  margin-top: 2rem;
`;
const Perk = styled.div`
  display: flex; align-items: center; gap: 0.875rem;
  padding: 1.25rem 1.375rem;
  border-radius: 1.25rem;
  background: ${({ theme }) => theme.colors.surfaceAlt};
  svg { flex-shrink: 0; color: ${({ theme }) => theme.colors.primary}; }
`;
const PerkTitle = styled.div`font-size: 0.9375rem; font-weight: 600;`;
const PerkText = styled.div`margin-top: 0.125rem; font-size: 0.875rem; color: ${({ theme }) => theme.colors.textSecondary};`;
const Shortcuts = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(10.625rem, 1fr));
  gap: 1rem;
  margin-top: 2rem;
  ${({ theme }) => theme.media.mobile} { grid-template-columns: repeat(2, 1fr); gap: 0.75rem; }
`;
const Shortcut = styled(Link)`
  display: flex; flex-direction: column; align-items: center; gap: 0.875rem;
  padding: 1.75rem 0.75rem;
  border-radius: ${({ theme }) => theme.radii.xl};
  background: ${({ theme }) => theme.colors.surface};
  color: ${({ theme }) => theme.colors.ink};
  font-size: 0.9375rem; font-weight: 600; text-align: center;
  transition: background-color 0.15s ease;
  svg { color: ${({ theme }) => theme.colors.primary}; }
  > div { width: 100%; max-width: 7rem; }
  small { margin-top: -0.5rem; font-size: 0.8125rem; font-weight: 400; color: ${({ theme }) => theme.colors.textSecondary}; }
  &:hover { background: ${({ theme }) => theme.colors.border}; color: ${({ theme }) => theme.colors.ink}; }
`;
const TitleRow = styled.div`
  display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 0.75rem;
`;
const Spaced = styled.div`margin-top: 2rem;`;
const Centered = styled.div`
  text-align: center;
  > div { margin-top: 3rem; }
`;
const StepNumber = styled.div`
  width: 3.5rem; height: 3.5rem; margin: 0 auto;
  display: grid; place-items: center;
  border-radius: 50%;
  background: ${({ theme }) => theme.colors.surface};
  color: ${({ theme }) => theme.colors.primary};
  font-size: 1.25rem; font-weight: 700;
`;
const StepTitle = styled.h3`margin-top: 1.125rem; font-size: 1.1875rem; font-weight: 600;`;
const StepText = styled.p`
  max-width: 17.5rem; margin: 0.5rem auto 0;
  font-size: 0.9375rem; line-height: 1.5;
  color: ${({ theme }) => theme.colors.textSecondary};
`;
