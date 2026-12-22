import styled from "styled-components";
import { useParams } from "react-router-dom";
import { MessageCircle } from "lucide-react";
import { Main } from "@/components/ui/Layout";
import { Breadcrumbs, Segmented } from "@/components/ui/Navigation";
import { PageTitle, PageSubtitle, Eyebrow } from "@/components/ui/Typography";
import { PillSelect } from "@/components/ui/Form";
import { Button } from "@/components/ui/Button";
import { CatalogResults } from "@/components/catalog/CatalogResults";
import { useCatalogFilters } from "@/hooks/useCatalogFilters";
import { useAsync } from "@/hooks/useAsync";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { useCartActions } from "@/hooks/useCartActions";
import { listProducts, getProductsBySlugs } from "@/services/catalogService";
import { getCategory } from "@/constants/categories";
import { ROUTES } from "@/constants/routes";
import { SORT_OPTIONS, STORE } from "@/constants/store";
import NotFoundPage from "@/pages/errors/NotFoundPage";

export default function CategoryPage() {
  const { slug } = useParams();
  const category = getCategory(slug);
  if (!category) return <NotFoundPage />;
  return <Category key={slug} category={category} />;
}

function Category({ category }) {
  useDocumentTitle(category.longName ?? category.name);
  const f = useCatalogFilters(category.facets.map((x) => x.key));
  const { data: result, loading, error } = useAsync(
    () => listProducts({ category: category.slug, ...f.query }),
    [category.slug, f.queryKey],
  );

  const subtitle = category.subtitleFull ?? `${result?.categoryTotal ?? "…"} ${category.subtitle}`;
  const quick = category.quickTabs;
  const quickOptions = quick && result?.facets?.[quick.key]
    ? [{ value: "", label: "Todo" }, ...result.facets[quick.key].map((o) => ({ value: o.value, label: o.value }))]
    : null;

  return (
    <Main>
      <Breadcrumbs items={[{ label: "Inicio", to: ROUTES.home }, { label: category.longName ?? category.name }]} />
      <Head>
        <div>
          <PageTitle>{category.title}</PageTitle>
          <PageSubtitle>{subtitle}</PageSubtitle>
        </div>
        <SortLabel>
          Ordenar por
          <PillSelect value={f.sort} onChange={(e) => f.setValue("sort", e.target.value)}>
            {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </PillSelect>
        </SortLabel>
      </Head>

      {category.uses && (
        <Uses>
          {category.uses.map(({ icon: Icon, title, text }) => (
            <Use key={title}>
              <Icon size={28} strokeWidth={1.6} aria-hidden="true" />
              <div><b>{title}</b><span>{text}</span></div>
            </Use>
          ))}
        </Uses>
      )}

      <CatalogResults
        facets={category.facets}
        f={f}
        result={result}
        loading={loading}
        error={error}
        before={
          quickOptions && (
            <QuickTabs>
              <Segmented
                label={quick.label}
                options={quickOptions}
                value={f.filters[quick.key]?.[0] ?? ""}
                onChange={(v) => {
                  (f.filters[quick.key] ?? []).forEach((old) => f.toggleValue(quick.key, old));
                  if (v) f.toggleValue(quick.key, v);
                }}
              />
            </QuickTabs>
          )
        }
        after={
          <>
            {category.advice && <Advice advice={category.advice} />}
            {category.promo && <Promo promo={category.promo} />}
          </>
        }
      />
    </Main>
  );
}

function Advice({ advice }) {
  return (
    <AdviceBox>
      <MessageCircle size={28} strokeWidth={1.6} aria-hidden="true" />
      <div>
        <b>{advice.title}</b>
        <p>{advice.text}</p>
      </div>
      <Button href={STORE.whatsappUrl}>{advice.cta}</Button>
    </AdviceBox>
  );
}

function Promo({ promo }) {
  const { addToCart } = useCartActions();
  const addAll = async () => {
    const products = await getProductsBySlugs(promo.productSlugs);
    products.forEach((p, i) => addToCart(p, { silent: i < products.length - 1 }));
  };
  return (
    <PromoBox>
      <div>
        <Eyebrow $onDark>{promo.eyebrow}</Eyebrow>
        <h2>{promo.title}</h2>
        <p>{promo.text}</p>
      </div>
      <Button variant="light" size="lg" onClick={addAll}>{promo.cta}</Button>
    </PromoBox>
  );
}

const Head = styled.div`
  display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 1.25rem;
  margin-top: 1.25rem;
`;
const SortLabel = styled.label`
  display: flex; align-items: center; gap: 0.625rem;
  font-size: 0.875rem; color: ${({ theme }) => theme.colors.textSecondary};
`;
const Uses = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(13.75rem, 1fr));
  gap: 1rem;
  margin-top: 2rem;
`;
const Use = styled.div`
  display: flex; align-items: center; gap: 0.875rem;
  padding: 1.125rem 1.25rem;
  border-radius: 1.25rem;
  background: ${({ theme }) => theme.colors.surface};
  svg { flex-shrink: 0; color: ${({ theme }) => theme.colors.primary}; }
  b { display: block; font-size: 0.9375rem; font-weight: 600; }
  span { display: block; margin-top: 0.125rem; font-size: 0.8125rem; color: ${({ theme }) => theme.colors.textSecondary}; }
`;
const QuickTabs = styled.div`margin-top: 1rem;`;
const AdviceBox = styled.div`
  display: flex; flex-wrap: wrap; align-items: center; gap: 1rem 1.25rem;
  margin-top: 2.5rem;
  padding: 1.5rem 1.75rem;
  border-radius: ${({ theme }) => theme.radii["2xl"]};
  background: ${({ theme }) => theme.colors.surfaceAlt};
  > svg { color: ${({ theme }) => theme.colors.primary}; }
  > div { flex: 1 1 20rem; }
  b { font-size: 1.0625rem; font-weight: 700; }
  p { margin-top: 0.25rem; font-size: 0.9375rem; line-height: 1.5; color: ${({ theme }) => theme.colors.textSecondary}; }
`;
const PromoBox = styled.div`
  display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 1.5rem;
  margin-top: 2.5rem;
  padding: 2.5rem;
  border-radius: ${({ theme }) => theme.radii["3xl"]};
  background: ${({ theme }) => theme.colors.ink};
  color: ${({ theme }) => theme.colors.white};
  > div { flex: 1 1 22rem; }
  h2 { margin-top: 0.5rem; font-size: 1.75rem; font-weight: 700; letter-spacing: -0.03em; line-height: 1.15; }
  p { margin-top: 0.5rem; color: ${({ theme }) => theme.colors.onDark}; }
  ${({ theme }) => theme.media.mobile} { padding: 1.75rem 1.25rem; }
`;
