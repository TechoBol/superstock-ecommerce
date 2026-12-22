import { useMemo, useState } from "react";
import styled from "styled-components";
import { Heart, Share2, TrendingDown } from "lucide-react";
import { Main } from "@/components/ui/Layout";
import { Breadcrumbs, Segmented } from "@/components/ui/Navigation";
import { PageTitle, PageSubtitle, SectionTitle } from "@/components/ui/Typography";
import { PillSelect, CheckRow } from "@/components/ui/Form";
import { Button } from "@/components/ui/Button";
import { Notice, EmptyState, PageLoader } from "@/components/ui/Feedback";
import { ProductCard } from "@/components/product/ProductCard";
import { ProductGrid } from "@/components/product/ProductGrid";
import { StockAlertButton } from "@/components/product/StockAlertButton";
import { useAsync } from "@/hooks/useAsync";
import { useCartActions } from "@/hooks/useCartActions";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { getProductsBySlugs, getHome } from "@/services/catalogService";
import { setNotificationPref } from "@/services/accountService";
import { useFavoritesStore } from "@/stores/favoritesStore";
import { useIsLoggedIn } from "@/stores/authStore";
import { notify } from "@/stores/uiStore";
import { CATEGORIES } from "@/constants/categories";
import { ROUTES } from "@/constants/routes";
import { formatBs, shortDay } from "@/utils/format";

const FILTERS = [
  { value: "all", label: "Todos", match: () => true },
  { value: "available", label: "Disponibles", match: (p) => p.stock > 0 },
  { value: "dropped", label: "Bajaron de precio", match: (p) => p.dropped },
  { value: "out", label: "Agotados", match: (p) => p.stock <= 0 },
];
const SORTS = [
  { value: "recent", label: "Guardados recientemente", fn: (a, b) => b.savedAt.localeCompare(a.savedAt) },
  { value: "price_asc", label: "Precio: menor a mayor", fn: (a, b) => a.price - b.price },
  { value: "price_desc", label: "Precio: mayor a menor", fn: (a, b) => b.price - a.price },
];

export default function FavoritesPage() {
  useDocumentTitle("Mis favoritos");
  const saved = useFavoritesStore((s) => s.items);
  const loggedIn = useIsLoggedIn();
  const slugsKey = saved.map((i) => i.slug).join(",");
  const { data: products, loading } = useAsync(() => (slugsKey ? getProductsBySlugs(slugsKey.split(",")) : Promise.resolve([])), [slugsKey]);

  if (loading && !products) return <PageLoader />;
  if (!saved.length) return <EmptyFavorites loggedIn={loggedIn} />;

  // Junta el producto actual con lo guardado (fecha y precio al guardarlo)
  const items = (products ?? []).map((p) => {
    const meta = saved.find((s) => s.slug === p.slug);
    return { ...p, savedAt: meta?.savedAt ?? "", savedPrice: meta?.price, dropped: meta?.price > p.price };
  });
  return <FavoritesList items={items} loggedIn={loggedIn} />;
}

function FavoritesList({ items, loggedIn }) {
  const [filter, setFilter] = useState("all");
  const [sort, setSort] = useState("recent");
  const [priceAlerts, setPriceAlerts] = useState(true);
  const { addToCart } = useCartActions();

  const visible = useMemo(() => {
    const f = FILTERS.find((x) => x.value === filter);
    const s = SORTS.find((x) => x.value === sort);
    return items.filter(f.match).sort(s.fn);
  }, [items, filter, sort]);

  const available = items.filter((p) => p.stock > 0);
  const dropped = items.filter((p) => p.dropped);

  const addAvailable = () => {
    available.forEach((p, i) => addToCart(p, { variant: p.variants?.[0], silent: i < available.length - 1 }));
  };

  const share = async () => {
    const url = `${window.location.origin}${ROUTES.favorites}`;
    const text = `Mis favoritos en SuperStock:\n${items.map((p) => `• ${p.name} — ${formatBs(p.price)}`).join("\n")}`;
    if (navigator.share) await navigator.share({ title: "Mis favoritos", text, url }).catch(() => {});
    else {
      await navigator.clipboard.writeText(`${text}\n${url}`);
      notify("Lista copiada: pégala donde quieras");
    }
  };

  const togglePriceAlerts = async (on) => {
    setPriceAlerts(on);
    if (loggedIn) await setNotificationPref("priceDrop", on).catch(() => {});
  };

  const categoryName = (slug) => CATEGORIES.find((c) => c.slug === slug)?.longName ?? CATEGORIES.find((c) => c.slug === slug)?.name;

  return (
    <Main>
      <Breadcrumbs items={[{ label: "Inicio", to: ROUTES.home }, { label: "Favoritos" }]} />
      <Head>
        <div>
          <PageTitle>Mis favoritos.</PageTitle>
          <PageSubtitle>{items.length} {items.length === 1 ? "producto guardado" : "productos guardados"}{loggedIn ? ` · ${available.length} disponibles` : ""}</PageSubtitle>
        </div>
        <Actions>
          {loggedIn && <Button variant="outline" onClick={share}><Share2 size={18} aria-hidden="true" />Compartir lista</Button>}
          <Button onClick={addAvailable} disabled={!available.length}>Agregar disponibles al carrito</Button>
        </Actions>
      </Head>

      {loggedIn ? (
        dropped.length > 0 && (
          <Banner>
            <Notice icon={TrendingDown}>
              <strong>{dropped.length} {dropped.length === 1 ? "producto bajó" : "productos bajaron"} de precio</strong> desde que {dropped.length === 1 ? "lo guardaste" : "los guardaste"}.
            </Notice>
            <CheckRow>
              <input type="checkbox" checked={priceAlerts} onChange={(e) => togglePriceAlerts(e.target.checked)} />
              Avisarme por correo cuando bajen de precio
            </CheckRow>
          </Banner>
        )
      ) : (
        <GuestNotice>
          <Notice>
            Tus favoritos están guardados solo en este dispositivo. Inicia sesión para no perderlos y verlos en tu celular o computadora.
          </Notice>
          <Button to={ROUTES.login}>Iniciar sesión</Button>
          <Button variant="outline" to={ROUTES.register}>Crear cuenta</Button>
        </GuestNotice>
      )}

      <Toolbar>
        <Segmented
          label="Filtrar favoritos"
          value={filter}
          onChange={setFilter}
          options={FILTERS.map((f) => ({ value: f.value, label: `${f.label} (${items.filter(f.match).length})` }))}
        />
        <SortLabel>
          Ordenar por
          <PillSelect value={sort} onChange={(e) => setSort(e.target.value)}>
            {SORTS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </PillSelect>
        </SortLabel>
      </Toolbar>

      <Grid>
        {visible.length === 0 ? (
          <EmptyState compact icon={Heart} title="Nada por aquí con ese filtro." />
        ) : (
          <ProductGrid>
            {visible.map((p) => (
              <div key={p.slug}>
                <ProductCard
                  product={p}
                  layout="stacked"
                  eyebrow={categoryName(p.category)}
                  footer={
                    <Saved $dropped={p.dropped}>
                      {p.dropped ? `Bajó de ${formatBs(p.savedPrice)}` : p.savedAt ? `Guardado el ${shortDay(p.savedAt).slice(4)}` : null}
                    </Saved>
                  }
                />
                {p.stock <= 0 && <OutAlert><StockAlertButton slug={p.slug} size="md" variant="outline" /></OutAlert>}
              </div>
            ))}
          </ProductGrid>
        )}
      </Grid>
    </Main>
  );
}

function EmptyFavorites({ loggedIn }) {
  const { data } = useAsync(getHome, []);
  return (
    <Main>
      <Breadcrumbs items={[{ label: "Inicio", to: ROUTES.home }, { label: "Favoritos" }]} />
      <EmptyState
        icon={Heart}
        title="Aún no tienes favoritos."
        actions={
          loggedIn ? (
            <>
              <Button size="lg" to={ROUTES.category("herramientas")}>Explorar herramientas</Button>
              <Button size="lg" variant="outline" to={ROUTES.offers}>Ver ofertas</Button>
            </>
          ) : (
            <>
              <Button size="lg" to={ROUTES.login}>Iniciar sesión</Button>
              <Button size="lg" variant="outline" to={ROUTES.category("herramientas")}>Explorar herramientas</Button>
            </>
          )
        }
      >
        {loggedIn
          ? "Toca el corazón en cualquier producto para guardarlo aquí. Los verás en todos tus dispositivos donde inicies sesión."
          : "¿Ya guardaste productos antes? Inicia sesión para recuperarlos. Si no, toca el corazón en cualquier producto para guardarlo aquí."}
      </EmptyState>
      {data && (
        <Suggest>
          <SectionTitle>Te puede interesar.</SectionTitle>
          <ProductGrid>{data.bestSellers.map((p) => <ProductCard key={p.slug} product={p} />)}</ProductGrid>
        </Suggest>
      )}
    </Main>
  );
}

const Head = styled.div`
  display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 1.25rem;
  margin-top: 1.25rem;
`;
const Actions = styled.div`display: flex; flex-wrap: wrap; gap: 0.75rem;`;
const Banner = styled.div`
  display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0.75rem 1.5rem;
  margin-top: 2rem;
  > div:first-child { flex: 1 1 26rem; }
`;
const GuestNotice = styled.div`
  display: flex; flex-wrap: wrap; align-items: center; gap: 0.75rem;
  margin-top: 2rem;
  > div:first-child { flex: 1 1 30rem; }
`;
const Toolbar = styled.div`
  display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 1rem;
  margin-top: 2rem;
`;
const SortLabel = styled.label`
  display: flex; align-items: center; gap: 0.625rem;
  font-size: 0.875rem; color: ${({ theme }) => theme.colors.textSecondary};
`;
const Grid = styled.div`margin-top: 2rem;`;
const Saved = styled.p`
  margin-top: 0.375rem;
  font-size: 0.8125rem;
  font-weight: ${({ $dropped }) => ($dropped ? 600 : 400)};
  color: ${({ theme, $dropped }) => ($dropped ? theme.colors.primary : theme.colors.textMuted)};
`;
const OutAlert = styled.div`margin-top: 0.5rem; display: flex; > * { flex: 1; }`;
const Suggest = styled.section`margin-top: 4rem; > h2 { margin-bottom: 2rem; }`;
