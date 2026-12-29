import styled from "styled-components";
import { useParams } from "react-router-dom";
import { Main } from "@/components/ui/Layout";
import { Breadcrumbs } from "@/components/ui/Navigation";
import { PageTitle, PageSubtitle } from "@/components/ui/Typography";
import { PillSelect } from "@/components/ui/Form";
import { PageLoader } from "@/components/ui/Feedback";
import { CatalogResults } from "@/components/catalog/CatalogResults";
import { useCatalogFilters } from "@/hooks/useCatalogFilters";
import { useAsync } from "@/hooks/useAsync";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { listProducts } from "@/services/catalogService";
import { useCategory } from "@/hooks/useCategories";
import { ROUTES } from "@/constants/routes";
import { SORT_OPTIONS } from "@/constants/store";
import NotFoundPage from "@/pages/errors/NotFoundPage";

export default function CategoryPage() {
  const { slug } = useParams();
  const category = useCategory(slug);
  if (category === null) return <PageLoader />;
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

  const total = result?.categoryTotal;
  const noun = total === 1 ? "producto" : "productos";
  const subtitle = `${total ?? "…"} ${noun}${category.description ? ` · ${category.description}` : ""}`;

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

      <CatalogResults
        facets={category.facets}
        f={f}
        result={result}
        loading={loading}
        error={error}
      />
    </Main>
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
