import { useRef, useState } from "react";
import styled from "styled-components";
import { Main } from "@/components/ui/Layout";
import { Breadcrumbs, Segmented } from "@/components/ui/Navigation";
import { PageTitle, SectionTitle } from "@/components/ui/Typography";
import { PillSelect } from "@/components/ui/Form";
import { Button } from "@/components/ui/Button";
import { ProductCard, StockMeter } from "@/components/product/ProductCard";
import { ProductGrid, ProductGridSkeleton } from "@/components/product/ProductGrid";
import { EmptyState } from "@/components/ui/Feedback";
import { BadgePercent, Clock } from "lucide-react";
import { useAsync } from "@/hooks/useAsync";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { listProducts, getCurrentOffers } from "@/services/catalogService";
import { useCountdown } from "@/hooks/useCountdown";
import { useCategories, categoryLabel } from "@/hooks/useCategories";
import { ROUTES } from "@/constants/routes";

const SORTS = [
  { value: "discount", label: "Mayor descuento" },
  { value: "price_asc", label: "Precio: menor a mayor" },
  { value: "price_desc", label: "Precio: mayor a menor" },
  { value: "stock_low", label: "Por agotarse" },
];
const STEP = 8;

export default function OffersPage() {
  const categories = useCategories();
  useDocumentTitle("Ofertas");
  const [sort, setSort] = useState("discount");
  const [category, setCategory] = useState("");
  const [limit, setLimit] = useState(STEP);
  const grid = useRef(null);
  const { data: current } = useAsync(getCurrentOffers, []);

  const { data, loading } = useAsync(
    () => listProducts({ onSale: true, sort, category: category || undefined, pageSize: limit }),
    [sort, category, limit],
  );

  return (
    <Main>
      <Breadcrumbs items={[{ label: "Inicio", to: ROUTES.home }, { label: "Ofertas" }]} />
      <Title>Ofertas.</Title>
      {current?.length > 0 && (
        <Campaigns>
          {current.slice(0, 3).map((o) => <Campaign key={`${o.name}-${o.endsAt}`} offer={o} />)}
        </Campaigns>
      )}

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
          options={[{ value: "", label: "Todas" }, ...(categories ?? []).map((c) => ({ value: c.slug, label: c.longName ?? c.name }))]}
        />
      </Filters>

      <Results>
        {!data && loading ? (
          <ProductGridSkeleton count={4} />
        ) : !data?.items.length ? (
          <EmptyState compact icon={BadgePercent} title="Por ahora no hay ofertas.">
            Cuando publiquemos descuentos los verás aquí.
          </EmptyState>
        ) : (
          <ProductGrid>
            {data.items.map((p) => (
              <ProductCard key={p.slug} product={p} layout="stacked" showDiscount eyebrow={categoryLabel(categories, p.category)} footer={<StockMeter stock={p.stock} />} />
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

function Campaign({ offer }) {
  const left = useCountdown(offer.endsAt);
  const time =
    left.days > 0
      ? `${left.days} ${left.days === 1 ? "día" : "días"} ${left.hours} h`
      : `${String(left.hours).padStart(2, "0")}:${String(left.minutes).padStart(2, "0")}:${String(left.seconds).padStart(2, "0")}`;
  return (
    <CampaignCard>
      <CampaignName>{offer.name}</CampaignName>
      <CampaignText>
        {offer.maxDiscount > 0 && <>Hasta {offer.maxDiscount}% de descuento · </>}
        {offer.count} {offer.count === 1 ? "producto" : "productos"}
      </CampaignText>
      <Ends>
        <Clock size={15} aria-hidden="true" />
        {left.done ? "Terminó" : <>Termina en <b>{time}</b></>}
      </Ends>
    </CampaignCard>
  );
}

const Title = styled(PageTitle)`margin-top: 1.25rem;`;
const Campaigns = styled.div`
  display: grid; gap: 1rem; margin-top: 1.5rem;
  grid-template-columns: repeat(auto-fit, minmax(16rem, 1fr));
`;
const CampaignCard = styled.div`
  padding: 1.5rem 1.625rem;
  border-radius: ${({ theme }) => theme.radii.xl};
  background: ${({ theme }) => theme.colors.surface};
`;
const CampaignName = styled.h2`font-size: 1.375rem; font-weight: 700; letter-spacing: -0.01em;`;
const CampaignText = styled.p`margin-top: 0.375rem; font-size: 0.9375rem; color: ${({ theme }) => theme.colors.textSecondary};`;
const Ends = styled.p`
  display: flex; align-items: center; gap: 0.375rem; margin-top: 1rem;
  font-size: 0.875rem; color: ${({ theme }) => theme.colors.primary};
  b { font-variant-numeric: tabular-nums; }
`;
const ListHead = styled.div`
  display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 1rem;
  margin-top: 2rem; scroll-margin-top: 6rem;
`;
const SortLabel = styled.label`
  display: flex; align-items: center; gap: 0.625rem;
  font-size: 0.875rem; color: ${({ theme }) => theme.colors.textSecondary};
`;
const Filters = styled.div`margin-top: 1.5rem;`;
const Results = styled.div`margin-top: 2rem;`;
const More = styled.div`display: flex; justify-content: center; margin-top: 3rem;`;
