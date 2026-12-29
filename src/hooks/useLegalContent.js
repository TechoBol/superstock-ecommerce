import { useAsync } from "@/hooks/useAsync";
import { getLegalPage } from "@/services/storeService";

const dateFmt = new Intl.DateTimeFormat("es-BO", { day: "numeric", month: "long", year: "numeric" });

/**
 * Texto legal desde el backend (se edita en el panel → Tienda online → Textos
 * legales). Si el backend no responde se usa el texto que trae la tienda
 * (src/content), así la página nunca queda vacía.
 * → { content, loading }
 */
export function useLegalContent(slug, fallback) {
  const { data, error, loading } = useAsync(() => getLegalPage(slug), [slug]);
  if (data && !error) {
    return {
      loading: false,
      content: {
        intro: data.intro,
        summary: data.summary ?? [],
        sections: data.sections ?? [],
        updated: dateFmt.format(new Date(data.publishedAt)),
      },
    };
  }
  return { loading: loading && !error, content: fallback };
}
