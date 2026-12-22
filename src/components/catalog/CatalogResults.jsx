import { useState } from "react";
import styled from "styled-components";
import { SlidersHorizontal, X, SearchX } from "lucide-react";
import { FiltersPanel } from "./FiltersPanel";
import { ProductCard } from "@/components/product/ProductCard";
import { ProductGrid, ProductGridSkeleton } from "@/components/product/ProductGrid";
import { Pagination, Chip } from "@/components/ui/Navigation";
import { Button } from "@/components/ui/Button";
import { Drawer, CloseButton, OverlayHeader } from "@/components/ui/Overlay";
import { EmptyState, Notice } from "@/components/ui/Feedback";

const DELIVERY = { home: "Envío a domicilio", pickup: "Retiro en tienda" };

/**
 * Filtros + rejilla + paginación (categoría y búsqueda).
 * En escritorio los filtros van a la izquierda; en móvil se abren en un panel.
 */
export function CatalogResults({ facets, f, result, loading, error, before, after, emptyState }) {
  const [filtersOpen, setFiltersOpen] = useState(false);
  const counts = result?.facets;

  const chips = [
    ...Object.entries(f.filters).flatMap(([key, values]) => values.map((v) => ({ id: `${key}:${v}`, label: v, remove: () => f.toggleValue(key, v) }))),
    ...f.delivery.map((v) => ({ id: `d:${v}`, label: DELIVERY[v], remove: () => f.toggleValue("delivery", v) })),
    f.inStock && { id: "stock", label: "Solo en stock", remove: () => f.setValue("stock", false) },
    f.onSale && { id: "sale", label: "En oferta", remove: () => f.setValue("sale", false) },
    f.min && { id: "min", label: `Desde Bs. ${f.min}`, remove: () => f.setValue("min", "") },
    f.max && { id: "max", label: `Hasta Bs. ${f.max}`, remove: () => f.setValue("max", "") },
  ].filter(Boolean);

  return (
    <Layout>
      <Sidebar aria-label="Filtros">
        <FiltersPanel facets={facets} counts={counts} f={f} total={result?.total ?? 0} />
      </Sidebar>

      <Results>
        <MobileFilters>
          <Button variant="outline" size="sm" onClick={() => setFiltersOpen(true)}>
            <SlidersHorizontal size={16} aria-hidden="true" />
            Filtros{f.activeCount ? ` (${f.activeCount})` : ""}
          </Button>
        </MobileFilters>

        <Summary aria-live="polite">
          <span>{result ? `${result.total} ${result.total === 1 ? "resultado" : "resultados"}` : "Buscando…"}{chips.length ? " ·" : ""}</span>
          {chips.map((c) => (
            <Chip key={c.id} onClick={c.remove} aria-label={`Quitar filtro ${c.label}`}>
              {c.label}
              <X size={14} aria-hidden="true" />
            </Chip>
          ))}
        </Summary>

        {before}

        <Grid>
          {error ? (
            <Notice tone="danger">{error.message}</Notice>
          ) : loading && !result ? (
            <ProductGridSkeleton count={6} min="15rem" />
          ) : result.items.length === 0 ? (
            emptyState ?? (
              <EmptyState compact icon={SearchX} title="No hay productos con esos filtros." actions={<Button variant="outline" onClick={f.clear}>Limpiar filtros</Button>}>
                Prueba quitando alguno o amplía el rango de precio.
              </EmptyState>
            )
          ) : (
            <ProductGrid $min="15rem" aria-busy={loading}>
              {result.items.map((p) => <ProductCard key={p.slug} product={p} />)}
            </ProductGrid>
          )}
        </Grid>

        {after}

        {result && <Pagination page={result.page} pageCount={result.pageCount} onChange={f.setPage} />}
      </Results>

      <Drawer open={filtersOpen} onClose={() => setFiltersOpen(false)} label="Filtros">
        <OverlayHeader>
          Filtrar productos
          <CloseButton onClick={() => setFiltersOpen(false)} />
        </OverlayHeader>
        <DrawerBody>
          <FiltersPanel facets={facets} counts={counts} f={f} total={result?.total ?? 0} onApply={() => setFiltersOpen(false)} />
        </DrawerBody>
      </Drawer>
    </Layout>
  );
}

const Layout = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 2.5rem;
  align-items: flex-start;
  margin-top: 2.5rem;
  ${({ theme }) => theme.media.tablet} { margin-top: 1.5rem; }
`;
const Sidebar = styled.aside`
  flex: 0 0 16.25rem;
  ${({ theme }) => theme.media.tablet} { display: none; }
`;
const Results = styled.div`flex: 999 1 35rem; min-width: 0;`;
const MobileFilters = styled.div`
  display: none;
  margin-bottom: 1rem;
  ${({ theme }) => theme.media.tablet} { display: block; }
`;
const Summary = styled.div`
  display: flex; flex-wrap: wrap; align-items: center; gap: 0.625rem;
  min-height: 2.25rem;
  > span { font-size: 0.875rem; color: ${({ theme }) => theme.colors.textSecondary}; }
`;
const Grid = styled.div`margin-top: 1.5rem;`;
const DrawerBody = styled.div`padding: 0.5rem 1.5rem 1.5rem;`;
