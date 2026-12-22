import { useRef, useState } from "react";
import styled from "styled-components";
import { Link } from "react-router-dom";
import { Main } from "@/components/ui/Layout";
import { Breadcrumbs, Segmented } from "@/components/ui/Navigation";
import { PageTitle, SectionTitle } from "@/components/ui/Typography";
import { PillSelect } from "@/components/ui/Form";
import { Button } from "@/components/ui/Button";
import { ProductCard, StockMeter } from "@/components/product/ProductCard";
import { ProductGrid, ProductGridSkeleton } from "@/components/product/ProductGrid";
import { useAsync } from "@/hooks/useAsync";
import { useCountdown } from "@/hooks/useCountdown";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { listProducts } from "@/services/catalogService";
import { CATEGORIES } from "@/constants/categories";
import { ROUTES } from "@/constants/routes";

// La campaña vigente. Cuando haya backend, esto puede venir de GET /store/campaign
const CAMPAIGN = {
  eyebrow: "Oferta destacada",
  title: ["Fin de año SuperStock.", "Hasta 25% de descuento."],
  text: "En herramientas, bombas, fumigadoras y más · Válido hasta el 31 de diciembre.",
  endsAt: `${new Date().getFullYear()}-12-31T23:59:59`,
};

const SORTS = [
  { value: "discount", label: "Mayor descuento" },
  { value: "price_asc", label: "Precio: menor a mayor" },
  { value: "price_desc", label: "Precio: mayor a menor" },
  { value: "stock_low", label: "Por agotarse" },
];
const STEP = 8;

export default function OffersPage() {
  useDocumentTitle("Ofertas");
  const [sort, setSort] = useState("discount");
  const [category, setCategory] = useState("");
  const [limit, setLimit] = useState(STEP);
  const grid = useRef(null);

  const { data, loading } = useAsync(
    () => listProducts({ onSale: true, sort, category: category || undefined, pageSize: limit }),
    [sort, category, limit],
  );

  return (
    <Main>
      <Breadcrumbs items={[{ label: "Inicio", to: ROUTES.home }, { label: "Ofertas" }]} />
      <Title>Ofertas.</Title>

      <Hero>
        <Featured>
          <Kicker>{CAMPAIGN.eyebrow}</Kicker>
          <h2>{CAMPAIGN.title[0]}<br />{CAMPAIGN.title[1]}</h2>
          <p>{CAMPAIGN.text}</p>
          <Countdown endsAt={CAMPAIGN.endsAt} />
          <div>
            <Button variant="light" size="lg" onClick={() => grid.current?.scrollIntoView({ behavior: "smooth" })}>Ver productos en oferta</Button>
          </div>
        </Featured>
        <Side>
          <SideCard to={ROUTES.category("cocina-industrial")} $tone="sage">
            <small>Combo cocina industrial</small>
            <strong>Freidora + plancha de 4 quemadores a Bs. 5.590</strong>
            <span>Ver combo ›</span>
          </SideCard>
          <SideCard to={ROUTES.category("bombas-de-agua")}>
            <small>Bombas de agua</small>
            <strong>Bomba periférica 1/2 HP desde Bs. 383</strong>
            <span>Ver bombas ›</span>
          </SideCard>
        </Side>
      </Hero>

      <ListHead ref={grid}>
        <SectionTitle>Productos en oferta.</SectionTitle>
        <SortLabel>
          Ordenar por
          <PillSelect value={sort} onChange={(e) => setSort(e.target.value)}>
            {SORTS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </PillSelect>
        </SortLabel>
      </ListHead>
      <Filters>
        <Segmented
          label="Categorías en oferta"
          value={category}
          onChange={(v) => { setCategory(v); setLimit(STEP); }}
          options={[{ value: "", label: "Todas" }, ...CATEGORIES.map((c) => ({ value: c.slug, label: c.longName ?? c.name }))]}
        />
      </Filters>

      <Results>
        {!data && loading ? (
          <ProductGridSkeleton count={4} />
        ) : (
          <ProductGrid>
            {data.items.map((p) => (
              <ProductCard key={p.slug} product={p} layout="stacked" showDiscount eyebrow={CATEGORIES.find((c) => c.slug === p.category)?.longName ?? CATEGORIES.find((c) => c.slug === p.category)?.name} footer={<StockMeter stock={p.stock} />} />
            ))}
          </ProductGrid>
        )}
      </Results>
      {data && data.total > data.items.length && (
        <More>
          <Button variant="outline" size="lg" loading={loading} onClick={() => setLimit((l) => l + STEP)}>Ver más ofertas</Button>
        </More>
      )}
    </Main>
  );
}

function Countdown({ endsAt }) {
  const { days, hours, minutes, seconds } = useCountdown(endsAt);
  const parts = [[days, "días"], [hours, "horas"], [minutes, "min"], [seconds, "seg"]];
  return (
    <Timer role="timer" aria-label={`Termina en ${days} días, ${hours} horas y ${minutes} minutos`}>
      {parts.map(([n, label]) => (
        <TimeBox key={label}><b>{String(n).padStart(2, "0")}</b><span>{label}</span></TimeBox>
      ))}
    </Timer>
  );
}

const Title = styled(PageTitle)`margin-top: 1.25rem;`;
const Hero = styled.div`display: flex; flex-wrap: wrap; gap: 1.25rem; margin-top: 1.75rem;`;
const Featured = styled.div`
  flex: 2 1 35rem; min-width: 0;
  display: flex; flex-direction: column; justify-content: center;
  padding: 3rem 3.25rem;
  border-radius: ${({ theme }) => theme.radii["3xl"]};
  background: ${({ theme }) => theme.colors.ink};
  color: ${({ theme }) => theme.colors.onDarkStrong};
  h2 { margin-top: 0.75rem; font-size: 3.25rem; line-height: 1.04; font-weight: 700; letter-spacing: -0.045em; color: ${({ theme }) => theme.colors.white}; }
  p { margin-top: 0.875rem; font-size: 1.0625rem; line-height: 1.5; color: ${({ theme }) => theme.colors.onDark}; }
  > div:last-child { margin-top: 1.75rem; }
  ${({ theme }) => theme.media.mobile} { padding: 2rem 1.25rem; h2 { font-size: 2.125rem; } }
`;
const Kicker = styled.p`
  && { margin: 0; font-size: 0.8125rem; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; color: ${({ theme }) => theme.colors.sage}; }
`;
const Timer = styled.div`display: flex; flex-wrap: wrap; gap: 0.625rem; margin-top: 1.625rem;`;
const TimeBox = styled.div`
  min-width: 4.75rem; padding: 0.75rem 0.5rem; text-align: center;
  border-radius: 1rem;
  background: ${({ theme }) => theme.colors.onDarkGlass};
  b { display: block; font-size: 2.125rem; font-weight: 700; letter-spacing: -0.03em; color: ${({ theme }) => theme.colors.white}; font-variant-numeric: tabular-nums; }
  span { display: block; margin-top: 0.125rem; font-size: 0.75rem; color: ${({ theme }) => theme.colors.onDark}; }
`;
const Side = styled.div`flex: 1 1 20rem; min-width: 0; display: flex; flex-direction: column; gap: 1.25rem;`;
const SideCard = styled(Link)`
  flex: 1;
  display: flex; flex-direction: column; justify-content: center;
  padding: 2rem;
  border-radius: ${({ theme }) => theme.radii["3xl"]};
  background: ${({ theme, $tone }) => ($tone === "sage" ? theme.colors.sage : theme.colors.surface)};
  color: ${({ theme }) => theme.colors.ink};
  small { font-size: 0.8125rem; font-weight: 600; color: ${({ theme }) => theme.colors.primary}; }
  strong { margin-top: 0.5rem; font-size: 1.625rem; line-height: 1.12; font-weight: 700; letter-spacing: -0.03em; }
  span { margin-top: 0.875rem; font-size: 0.9375rem; font-weight: 600; }
  &:hover { color: ${({ theme }) => theme.colors.ink}; filter: brightness(0.97); }
`;
const ListHead = styled.div`
  display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 1rem;
  margin-top: 5rem; scroll-margin-top: 6rem;
`;
const SortLabel = styled.label`
  display: flex; align-items: center; gap: 0.625rem;
  font-size: 0.875rem; color: ${({ theme }) => theme.colors.textSecondary};
`;
const Filters = styled.div`margin-top: 1.5rem;`;
const Results = styled.div`margin-top: 2rem;`;
const More = styled.div`display: flex; justify-content: center; margin-top: 3rem;`;
