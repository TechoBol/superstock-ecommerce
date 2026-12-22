import { useCallback, useMemo } from "react";
import { useSearchParams } from "react-router-dom";

/**
 * Filtros del catálogo guardados en la URL (?type=Taladros&brand=Bosch&page=2),
 * así se pueden compartir y el botón Atrás funciona.
 * facetKeys: campos que son listas de casillas (type, brand, attrs.power…)
 */
export function useCatalogFilters(facetKeys, defaults = {}) {
  const [params, setParams] = useSearchParams();
  const keysId = facetKeys.join("|");

  const state = useMemo(() => {
    const filters = Object.fromEntries(keysId.split("|").filter(Boolean).map((k) => [k, params.getAll(k)]));
    return {
      filters,
      min: params.get("min") ?? "",
      max: params.get("max") ?? "",
      delivery: params.getAll("delivery"),
      inStock: params.get("stock") === "1",
      onSale: params.get("sale") === "1",
      sort: params.get("sort") ?? defaults.sort ?? "best",
      page: Number(params.get("page") ?? 1),
      q: params.get("q") ?? "",
    };
  }, [params, keysId, defaults.sort]);

  const update = useCallback(
    (mutate, { keepPage = false } = {}) =>
      setParams((prev) => {
        const next = new URLSearchParams(prev);
        mutate(next);
        if (!keepPage) next.delete("page");
        return next;
      }, { replace: true }),
    [setParams],
  );

  const toggleValue = useCallback(
    (key, value) =>
      update((p) => {
        const values = p.getAll(key);
        p.delete(key);
        (values.includes(value) ? values.filter((v) => v !== value) : [...values, value]).forEach((v) => p.append(key, v));
      }),
    [update],
  );

  const setValue = useCallback(
    (key, value) => update((p) => (value === "" || value === false || value == null ? p.delete(key) : p.set(key, value === true ? "1" : value))),
    [update],
  );

  const setPage = useCallback(
    (page) => {
      update((p) => p.set("page", page), { keepPage: true });
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    [update],
  );

  const clear = useCallback(
    () => update((p) => [...p.keys()].filter((k) => k !== "q" && k !== "sort").forEach((k) => p.delete(k))),
    [update],
  );

  const activeCount =
    Object.values(state.filters).flat().length + state.delivery.length + (state.inStock ? 1 : 0) + (state.onSale ? 1 : 0) + (state.min ? 1 : 0) + (state.max ? 1 : 0);

  // Solo los datos (sin funciones) para enviar al service; queryKey sirve de dependencia
  const { q: _q, ...query } = state;
  const queryKey = JSON.stringify(query);

  return { ...state, query, queryKey, toggleValue, setValue, setPage, clear, activeCount };
}
