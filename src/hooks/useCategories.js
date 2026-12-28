import { useMemo } from "react";
import { Tag } from "lucide-react";
import { useStoreInfoStore } from "@/stores/storeInfoStore";

const FACETS = [{ key: "type", label: "Línea" }];

/**
 * Categorías de la tienda = las MARCAS con productos (GET /store/categories),
 * ordenadas por cantidad. Dentro de cada una se filtra por línea.
 * Devuelve null mientras no llegan del backend.
 */
export function useCategories() {
  const remote = useStoreInfoStore((s) => s.categories);
  return useMemo(
    () =>
      remote
        ? remote.map((c) => ({
            ...c,
            title: c.title || `${c.name}.`,
            subtitle: "productos",
            description: c.subtitle || null,
            facets: c.facets?.length ? c.facets : FACETS,
            Icon: Tag,
          }))
        : null,
    [remote],
  );
}

/** La categoría del slug; undefined si no existe, null mientras carga. */
export function useCategory(slug) {
  const categories = useCategories();
  return categories ? categories.find((c) => c.slug === slug) : null;
}

/** Nombre a mostrar de una categoría. */
export const categoryLabel = (categories, slug) => categories?.find((x) => x.slug === slug)?.name ?? null;
