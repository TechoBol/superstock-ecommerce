import styled from "styled-components";
import { Link, useSearchParams } from "react-router-dom";
import { SearchX } from "lucide-react";
import { Main } from "@/components/ui/Layout";
import { Breadcrumbs, Segmented } from "@/components/ui/Navigation";
import { PageTitle, SectionTitle } from "@/components/ui/Typography";
import { PillSelect } from "@/components/ui/Form";
import { Button } from "@/components/ui/Button";
import { CatalogResults } from "@/components/catalog/CatalogResults";
import { ProductCard } from "@/components/product/ProductCard";
import { ProductGrid } from "@/components/product/ProductGrid";
import { useCatalogFilters } from "@/hooks/useCatalogFilters";
import { useAsync } from "@/hooks/useAsync";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { listProducts, getHome } from "@/services/catalogService";
import { useCategories, categoryLabel } from "@/hooks/useCategories";
import { ROUTES } from "@/constants/routes";
import { SORT_OPTIONS } from "@/constants/store";
import { useStoreInfo } from "@/hooks/useStoreInfo";

const FACETS = [
  { key: "brand", label: "Marca" },
  { key: "type", label: "Línea" },
];
const SEARCH_SORT = [{ value: "relevance", label: "Más relevantes" }, ...SORT_OPTIONS.filter((o) => o.value !== "new")];

export default function SearchPage() {
  const categories = useCategories();
  const [params, setParams] = useSearchParams();
  const q = params.get("q")?.trim() ?? "";
  const cat = params.get("cat") ?? "";
  const f = useCatalogFilters(FACETS.map((x) => x.key), { sort: "relevance" });
  useDocumentTitle(q ? `Resultados para “${q}”` : "Buscar");

  const { data: result, loading, error } = useAsync(
    () => listProducts({ q, category: cat || undefined, ...f.query }),
    [q, cat, f.queryKey],
  );

  const setCategory = (value) =>
    setParams((prev) => {
      const next = new URLSearchParams(prev);
      if (value) next.set("cat", value);
      else next.delete("cat");
      next.delete("page");
      return next;
    }, { replace: true });

  const noResults = result && result.total === 0 && f.activeCount === 0 && !cat;
  if (noResults) return <NoResults q={q} />;

  const catCounts = result?.facets?.category ?? [];
  const allCount = catCounts.reduce((s, c) => s + c.count, 0);
  const related = [...new Set(result?.items.map((p) => p.type.toLowerCase()) ?? [])].filter((t) => t !== q.toLowerCase()).slice(0, 2);

  return (
    <Main>
      <Breadcrumbs items={[{ label: "Inicio", to: ROUTES.home }, { label: "Búsqueda" }]} />
      <Head>
        <div>
          <Lead>Resultados para</Lead>
          <PageTitle>“{q}”</PageTitle>
          <Sub>
            {result ? `${allCount} productos` : "Buscando…"}
            {related.length > 0 && (
              <> · También puedes buscar {related.map((t, i) => (
                <span key={t}>{i > 0 && " o "}<Link to={ROUTES.search(t)}>{t}</Link></span>
              ))}</>
            )}
          </Sub>
        </div>
        <SortLabel>
          Ordenar por
          <PillSelect value={f.sort} onChange={(e) => f.setValue("sort", e.target.value)}>
            {SEARCH_SORT.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </PillSelect>
        </SortLabel>
      </Head>

      {catCounts.length > 1 && (
        <Cats>
          <Segmented
            label="Categorías encontradas"
            value={cat}
            onChange={setCategory}
            options={[{ value: "", label: `Todo (${allCount})` }, ...catCounts.map((c) => ({ value: c.value, label: `${categoryLabel(categories, c.value)} (${c.count})` }))]}
          />
        </Cats>
      )}

      <CatalogResults facets={FACETS} f={f} result={result} loading={loading} error={error} />
    </Main>
  );
}

function NoResults({ q }) {
  const categories = useCategories();
  const store = useStoreInfo();
  const firstWord = q.split(/\s+/)[0];
  const { data } = useAsync(async () => {
    const similar = await listProducts({ q: firstWord, pageSize: 4 });
    return similar.items.length ? similar.items : (await getHome()).bestSellers;
  }, [firstWord]);

  return (
    <Main>
      <Breadcrumbs items={[{ label: "Inicio", to: ROUTES.home }, { label: "Búsqueda" }]} />
      <Empty>
        <EmptyIcon><SearchX size={36} strokeWidth={1.6} aria-hidden="true" /></EmptyIcon>
        <EmptyTitle>No encontramos “{q}”.</EmptyTitle>
        <Tips>
          <div>
            <h2>Prueba así</h2>
            <ul>
              <li>Revisa que las palabras estén bien escritas.</li>
              <li>Usa palabras más generales, por ejemplo “{firstWord}” en lugar de la medida exacta.</li>
              <li>Prueba con el tipo de producto en vez de la marca o el modelo.</li>
            </ul>
          </div>
          <div>
            <h2>¿No lo encuentras?</h2>
            <p>Escríbenos qué necesitas y te decimos si lo tenemos o qué alternativa te sirve.</p>
            <Button href={`${store.whatsappUrl}?text=${encodeURIComponent(`Hola, busco: ${q}`)}`}>Preguntar por WhatsApp</Button>
          </div>
        </Tips>
        <h2>O explora por categoría</h2>
        <CatLinks>
          {(categories ?? []).slice(0, 8).map((c) => <Button key={c.slug} variant="soft" to={ROUTES.category(c.slug)}>{c.longName ?? c.name}</Button>)}
          <Button variant="soft" to={ROUTES.offers}>Ofertas</Button>
        </CatLinks>
      </Empty>
      {data?.length > 0 && (
        <Similar>
          <SectionTitle>Productos parecidos.</SectionTitle>
          <ProductGrid>{data.map((p) => <ProductCard key={p.slug} product={p} />)}</ProductGrid>
        </Similar>
      )}
    </Main>
  );
}

const Head = styled.div`
  display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 1.25rem;
  margin-top: 1.25rem;
`;
const Lead = styled.p`font-size: 1.125rem; color: ${({ theme }) => theme.colors.textSecondary}; margin-bottom: 0.25rem;`;
const Sub = styled.p`margin-top: 0.625rem; font-size: 1rem; color: ${({ theme }) => theme.colors.textSecondary}; a { font-weight: 600; }`;
const SortLabel = styled.label`
  display: flex; align-items: center; gap: 0.625rem;
  font-size: 0.875rem; color: ${({ theme }) => theme.colors.textSecondary};
`;
const Cats = styled.div`margin-top: 1.75rem;`;
const Empty = styled.section`
  max-width: 50rem;
  margin: 2.5rem auto 0;
  text-align: center;
  h2 { margin-top: 2.5rem; font-size: 1.1875rem; font-weight: 700; }
`;
const EmptyIcon = styled.div`
  width: 5.5rem; height: 5.5rem; margin: 0 auto;
  display: grid; place-items: center; border-radius: 50%;
  background: ${({ theme }) => theme.colors.surface}; color: ${({ theme }) => theme.colors.primary};
`;
const EmptyTitle = styled.h1`
  margin-top: 1.5rem;
  font-size: 2.75rem; font-weight: 700; letter-spacing: -0.04em; line-height: 1.1;
  ${({ theme }) => theme.media.mobile} { font-size: 1.875rem; }
`;
const Tips = styled.div`
  display: grid; grid-template-columns: repeat(auto-fit, minmax(17.5rem, 1fr)); gap: 1.25rem;
  margin-top: 2.5rem; text-align: left;
  > div { padding: 1.5rem 1.75rem; border-radius: ${({ theme }) => theme.radii["2xl"]}; background: ${({ theme }) => theme.colors.surfaceAlt}; }
  h2 { margin: 0 0 0.75rem; }
  ul { padding-left: 1.125rem; display: grid; gap: 0.5rem; font-size: 0.9375rem; line-height: 1.5; color: ${({ theme }) => theme.colors.textSecondary}; }
  p { margin-bottom: 1.25rem; font-size: 0.9375rem; line-height: 1.5; color: ${({ theme }) => theme.colors.textSecondary}; }
`;
const CatLinks = styled.div`display: flex; flex-wrap: wrap; justify-content: center; gap: 0.625rem; margin-top: 1rem;`;
const Similar = styled.section`
  margin-top: 5rem;
  > h2 { margin-bottom: 2rem; }
`;
