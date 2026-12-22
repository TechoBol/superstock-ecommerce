import styled from "styled-components";
import { Link } from "react-router-dom";
import { Truck, Store, QrCode, Drill, Wrench, SprayCan, Droplets, CookingPot, Wind } from "lucide-react";
import { Section, AutoGrid } from "@/components/ui/Layout";
import { SectionTitle, Eyebrow } from "@/components/ui/Typography";
import { Button, TextLink } from "@/components/ui/Button";
import { Picture } from "@/components/ui/Picture";
import { ProductCard } from "@/components/product/ProductCard";
import { ProductGrid, ProductGridSkeleton } from "@/components/product/ProductGrid";
import { useAsync } from "@/hooks/useAsync";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { getHome } from "@/services/catalogService";
import { ROUTES } from "@/constants/routes";
import { STORE } from "@/constants/store";

const PERKS = [
  { icon: Truck, title: `Envío hasta ${STORE.shippingRadiusKm} km`, text: "Entrega el mismo día en tu zona" },
  { icon: Store, title: "Retiro gratis en tienda", text: `Listo para recoger en ${STORE.pickupReadyHours} horas` },
  { icon: QrCode, title: "Pago con QR", text: "Rápido y seguro desde tu banco" },
];

const SHORTCUTS = [
  { icon: Drill, label: "Herramientas eléctricas", to: ROUTES.category("herramientas") },
  { icon: Wrench, label: "Brocas y accesorios", to: ROUTES.search("brocas") },
  { icon: SprayCan, label: "Fumigadoras", to: ROUTES.category("fumigacion") },
  { icon: Droplets, label: "Bombas de agua", to: ROUTES.category("bombas-de-agua") },
  { icon: CookingPot, label: "Freidoras industriales", to: ROUTES.category("cocina-industrial") },
  { icon: Wind, label: "Aspiradoras", to: ROUTES.category("limpieza") },
];

const STEPS = [
  { title: "Elige tus productos", text: "Más de 500 herramientas y equipos con precio y stock al día." },
  { title: "Paga con QR", text: "Escanea desde la app de tu banco y recibe tu factura al instante." },
  { title: "Recibe o recoge", text: `Te lo llevamos hasta ${STORE.shippingRadiusKm} km o lo retiras gratis en tienda.` },
];

export default function HomePage() {
  useDocumentTitle("Herramientas y equipos en Cochabamba");
  const { data, loading } = useAsync(getHome, []);

  return (
    <main>
      <Hero>
        <Eyebrow>Nuevo · Línea Pro 2027</Eyebrow>
        <HeroTitle>Herramientas que trabajan tanto como tú.</HeroTitle>
        <HeroText>
          Taladros, fumigadoras, bombas de agua y más. Pides aquí, pagas con QR y te lo llevamos a tu obra o a tu casa.
        </HeroText>
        <HeroCtas>
          <Button size="lg" to={ROUTES.category("herramientas")}>Comprar ahora</Button>
          <Button size="lg" variant="ghost" to={ROUTES.offers}>Ver ofertas ›</Button>
        </HeroCtas>
        <HeroMedia>
          <Picture ratio="21 / 9" radius="3xl" label="Foto principal: kit de herramientas eléctricas" />
        </HeroMedia>
      </Hero>

      <Section $tight>
        <AutoGrid $min="16.25rem" $gap="1rem">
          {PERKS.map(({ icon: Icon, title, text }) => (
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

      <Section>
        <SectionTitle>Compra por categoría.</SectionTitle>
        <Shortcuts>
          {SHORTCUTS.map(({ icon: Icon, label, to }) => (
            <Shortcut key={label} to={to}>
              <Icon size={40} strokeWidth={1.5} aria-hidden="true" />
              {label}
            </Shortcut>
          ))}
        </Shortcuts>
      </Section>

      <Section>
        <AutoGrid $min="26.25rem">
          <Feature $dark>
            <Eyebrow $onDark>Bombas de agua</Eyebrow>
            <FeatureTitle>Presión constante.<br />Todo el día.</FeatureTitle>
            <FeatureText>Periféricas y centrífugas desde 1/2 HP para casa, jardín y obra.</FeatureText>
            <FeatureCtas>
              <Button variant="light" to={ROUTES.category("bombas-de-agua")}>Comprar</Button>
              <Button variant="ghost" onDark to={ROUTES.category("bombas-de-agua")}>Ver más ›</Button>
            </FeatureCtas>
            <FeatureMedia><Picture ratio="16 / 10" radius="1.25rem 1.25rem 0 0" tone="dark" label="Foto bomba de agua" /></FeatureMedia>
          </Feature>
          <Feature>
            <Eyebrow>Fumigación</Eyebrow>
            <FeatureTitle>Cuida tu cultivo.<br />Sin esfuerzo.</FeatureTitle>
            <FeatureText>Fumigadoras manuales y a motor de 16 a 25 litros.</FeatureText>
            <FeatureCtas>
              <Button to={ROUTES.category("fumigacion")}>Comprar</Button>
              <Button variant="ghost" to={ROUTES.category("fumigacion")}>Ver más ›</Button>
            </FeatureCtas>
            <FeatureMedia><Picture ratio="16 / 10" radius="1.25rem 1.25rem 0 0" tone="sage" label="Foto fumigadora" /></FeatureMedia>
          </Feature>
        </AutoGrid>
      </Section>

      <Section>
        <TitleRow>
          <SectionTitle>Lo más vendido.</SectionTitle>
          <TextLink to={ROUTES.category("herramientas")}>Ver todo ›</TextLink>
        </TitleRow>
        <Spaced>
          {loading ? (
            <ProductGridSkeleton count={4} />
          ) : (
            <ProductGrid>
              {data?.bestSellers.map((p) => <ProductCard key={p.slug} product={p} eyebrow={CATEGORY_LABEL[p.category]} />)}
            </ProductGrid>
          )}
        </Spaced>
      </Section>

      <Section>
        <Promo>
          <div>
            <Eyebrow $onDark>Oferta de temporada</Eyebrow>
            <PromoTitle>Aspiradora seco y húmedo 30 L.<br />Ahora a Bs. 690.</PromoTitle>
            <PromoText>Potencia de 1.400 W para obra, taller y hogar. Antes Bs. 790. Válido hasta agotar stock.</PromoText>
            <Button size="lg" variant="light" to={ROUTES.product("aspiradora-seco-y-humedo-30-l")}>Aprovechar oferta</Button>
          </div>
          <PromoMedia><Picture ratio="4 / 3" tone="ink" label="Foto aspiradora" /></PromoMedia>
        </Promo>
      </Section>

      <Section>
        <Centered>
          <SectionTitle>Comprar en SuperStock es simple.</SectionTitle>
          <AutoGrid $min="15rem" $gap="2.5rem">
            {STEPS.map((s, i) => (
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

const CATEGORY_LABEL = {
  herramientas: "Herramientas eléctricas",
  fumigacion: "Fumigación",
  "bombas-de-agua": "Bombas de agua",
  "cocina-industrial": "Cocina industrial",
  limpieza: "Limpieza",
};

const Hero = styled.section`
  padding: 5.5rem 1.5rem 0;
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
const HeroMedia = styled.div`
  max-width: ${({ theme }) => theme.layout.maxWidth};
  margin: 3.5rem auto 0;
  font-size: 0.9375rem;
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
  &:hover { background: ${({ theme }) => theme.colors.border}; color: ${({ theme }) => theme.colors.ink}; }
`;
const Feature = styled.div`
  display: flex; flex-direction: column; align-items: center; text-align: center;
  padding: 3.25rem 3rem 0;
  overflow: hidden;
  border-radius: ${({ theme }) => theme.radii["3xl"]};
  background: ${({ theme, $dark }) => ($dark ? theme.colors.ink : theme.colors.surface)};
  color: ${({ theme, $dark }) => ($dark ? theme.colors.white : theme.colors.ink)};
  ${({ theme }) => theme.media.mobile} { padding: 2.25rem 1.25rem 0; }
`;
const FeatureTitle = styled.h3`
  margin-top: 0.625rem;
  font-size: 2.5rem; font-weight: 700; line-height: 1.08;
  letter-spacing: ${({ theme }) => theme.font.tracking.title};
  ${({ theme }) => theme.media.mobile} { font-size: 1.875rem; }
`;
const FeatureText = styled.p`
  margin-top: 0.875rem;
  font-size: 1.0625rem; line-height: 1.45;
  opacity: 0.85;
`;
const FeatureCtas = styled.div`display: flex; gap: 0.75rem; margin-top: 1.5rem;`;
const FeatureMedia = styled.div`width: 100%; margin-top: 2.25rem; font-size: 0.875rem;`;
const TitleRow = styled.div`
  display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 0.75rem;
`;
const Spaced = styled.div`margin-top: 2rem;`;
const Promo = styled.div`
  display: flex; flex-wrap: wrap; align-items: center; gap: 2.5rem;
  padding: 3.5rem;
  border-radius: ${({ theme }) => theme.radii["3xl"]};
  background: ${({ theme }) => theme.colors.primary};
  color: ${({ theme }) => theme.colors.white};
  > div:first-child { flex: 1 1 26.25rem; }
  ${({ theme }) => theme.media.mobile} { padding: 2rem 1.25rem; }
`;
const PromoTitle = styled.h2`
  margin-top: 0.625rem;
  font-size: 2.75rem; font-weight: 700; line-height: 1.06;
  letter-spacing: -0.04em;
  ${({ theme }) => theme.media.mobile} { font-size: 1.875rem; }
`;
const PromoText = styled.p`
  max-width: 28.75rem;
  margin: 1rem 0 1.75rem;
  font-size: 1.0625rem; line-height: 1.5;
  color: ${({ theme }) => theme.colors.onDark};
`;
const PromoMedia = styled.div`flex: 1 1 22.5rem; font-size: 0.875rem;`;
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
