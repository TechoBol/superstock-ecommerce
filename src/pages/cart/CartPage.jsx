import { useState } from "react";
import styled, { useTheme } from "styled-components";
import { Link } from "react-router-dom";
import { ShoppingBag, Trash2, RefreshCw, QrCode, FileText } from "lucide-react";
import { Main, SplitLayout, StickyAside } from "@/components/ui/Layout";
import { Breadcrumbs } from "@/components/ui/Navigation";
import { PageTitle, PageSubtitle, SectionTitle } from "@/components/ui/Typography";
import { Button, IconButton, LinkButton, TextLink } from "@/components/ui/Button";
import { Input, RadioCard } from "@/components/ui/Form";
import { Badge, EmptyState, Notice } from "@/components/ui/Feedback";
import { PaymentsPausedNotice } from "@/components/payment/PaymentsPausedNotice";
import { usePaymentsPaused } from "@/hooks/usePaymentsPaused";
import { Picture } from "@/components/ui/Picture";
import { QtyStepper } from "@/components/ui/QtyStepper";
import { ProductCard } from "@/components/product/ProductCard";
import { ProductGrid } from "@/components/product/ProductGrid";
import { TotalsTable } from "@/components/order/OrderSummary";
import { useAsync } from "@/hooks/useAsync";
import { useCartSync } from "@/hooks/useCartSync";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { getHome, getProduct, requestStockAlert } from "@/services/catalogService";
import { validateCoupon } from "@/services/orderService";
import { useScratchStore } from "@/stores/scratchStore";
import { payableItems, useCartStore } from "@/stores/cartStore";
import { useFavoritesStore } from "@/stores/favoritesStore";
import { useAuthStore } from "@/stores/authStore";
import { notify, useUiStore } from "@/stores/uiStore";
import { ROUTES } from "@/constants/routes";
import { useStoreInfo } from "@/hooks/useStoreInfo";
import { cartTotals } from "@/utils/pricing";
import { celebrate, originOf } from "@/utils/halo";
import { formatBs } from "@/utils/format";

export default function CartPage() {
  useDocumentTitle("Mi carrito");
  const items = useCartStore((s) => s.items);
  const { changes } = useCartSync();
  if (!items.length) return <EmptyCart />;
  return <Cart items={items} changes={changes} />;
}

function Cart({ items, changes }) {
  const store = useStoreInfo();
  const paymentsPaused = usePaymentsPaused();
  const { setQty, remove, deliveryMethod, setDeliveryMethod, coupon, setCoupon } = useCartStore();
  const openBranchPicker = useUiStore((s) => s.openBranchPicker);
  const toggleFavorite = useFavoritesStore((s) => s.toggle);
  const email = useAuthStore((s) => s.user?.email);

  const payable = payableItems(items);
  const zoneCovered = store.delivers;
  const method = zoneCovered ? deliveryMethod : "pickup";
  const totals = cartTotals(payable, { method, coupon, zoneCovered, shippingCost: store.shippingCost });
  const notes = Object.values(changes);
  const products = new Set(items.map((i) => i.slug)).size;

  const moveToFavorites = (line) => {
    toggleFavorite({ slug: line.slug, price: line.price });
    remove(line.key);
    notify("Movido a favoritos");
  };

  const alertMe = async (line) => {
    const to = email ?? window.prompt("¿A qué correo te avisamos?")?.trim();
    if (!to) return;
    await requestStockAlert(line.slug, to);
    notify(`Te avisaremos a ${to}`);
  };

  return (
    <Main>
      <Breadcrumbs items={[{ label: "Inicio", to: ROUTES.home }, { label: "Carrito" }]} />
      <Title>Mi carrito.</Title>
      <PageSubtitle>{products} {products === 1 ? "producto" : "productos"} · {totals.units} {totals.units === 1 ? "unidad" : "unidades"}</PageSubtitle>

      <SplitLayout>
        <div>
          {paymentsPaused && <PaymentsPausedNotice />}
          {notes.length > 0 && (
            <Notice icon={RefreshCw} role="status">
              <strong>Actualizamos tu carrito desde tu última visita:</strong>
              <NoteList>{notes.map((n) => <li key={n.summary}>{n.summary}</li>)}</NoteList>
            </Notice>
          )}

          <Lines>
            {items.map((line) => {
              const out = line.stock <= 0;
              const note = changes[line.key];
              const href = ROUTES.product(line.slug);
              return (
                <Line key={line.key}>
                  <Thumb $out={out}><Picture src={line.image} label={line.imageLabel} radius="lg" tone={out ? "muted" : "surface"} /></Thumb>
                  <LineInfo>
                    {out ? <OutName>{line.name}</OutName> : <Link to={href}>{line.name}</Link>}
                    {out ? (
                      <OutText>Agotado · no se cobra en tu total</OutText>
                    ) : (
                      <p>{line.variant ? `${line.variant} · ` : ""}{formatBs(line.price)} c/u</p>
                    )}
                    {note && !out && <NoteBadge $tone={note.tone}>{note.text}</NoteBadge>}
                    {line.heavy && !out && <Heavy>Equipo pesado: coordinamos la entrega por WhatsApp.</Heavy>}
                  </LineInfo>
                  {out ? (
                    <OutActions>
                      <Button variant="outline" onClick={() => alertMe(line)}>Avisarme cuando vuelva</Button>
                      <Button variant="ghost" onClick={() => moveToFavorites(line)}>Mover a favoritos</Button>
                      <IconButton aria-label={`Quitar ${line.name} del carrito`} onClick={() => remove(line.key)}><Trash2 size={18} aria-hidden="true" /></IconButton>
                    </OutActions>
                  ) : (
                    <>
                      <QtyStepper value={line.qty} max={line.stock} label={line.name} onChange={(n) => setQty(line.key, n)} />
                      <LineTotal>{formatBs(line.qty * line.price)}</LineTotal>
                      <IconButton aria-label={`Quitar ${line.name} del carrito`} onClick={() => remove(line.key)}><Trash2 size={18} aria-hidden="true" /></IconButton>
                    </>
                  )}
                </Line>
              );
            })}
          </Lines>
          <TextLink to={ROUTES.search("")} $size="0.9375rem">‹ Seguir comprando</TextLink>
        </div>

        <StickyAside>
          <AsideTitle>Resumen</AsideTitle>
          <Delivery>
            <legend>¿Cómo lo recibes?</legend>
            <RadioCard
              name="entrega"
              checked={method === "home"}
              disabled={!zoneCovered}
              onChange={() => setDeliveryMethod("home")}
              title="Envío a domicilio"
              aside={zoneCovered ? store.shippingLabel : null}
            >
              <Small>
                {!zoneCovered
                  ? `Estás a ${store.distanceKm} km: enviamos hasta ${store.shippingRadiusKm} km de la sucursal. `
                  : store.distanceKm != null
                    ? `Estás a ${store.distanceKm} km de ${store.branchName ?? "la sucursal"} · `
                    : `Según la distancia, hasta ${store.shippingRadiusKm} km · `}
                <LinkButton onClick={openBranchPicker}>Cambiar</LinkButton>
              </Small>
            </RadioCard>
            <RadioCard name="entrega" checked={method === "pickup"} onChange={() => setDeliveryMethod("pickup")} title="Retiro en tienda" text={`Listo en ${store.pickupReadyHours} horas`} aside="Gratis" />
          </Delivery>

          <TotalsTable totals={totals} />
          <Coupon coupon={coupon} onApply={setCoupon} subtotal={totals.subtotal} />
          <Fine>Precios con factura incluida</Fine>

          <Button to={ROUTES.checkout} size="xl" block disabled={!payable.length}>Continuar con la compra</Button>
          <Hints>
            <li><QrCode size={18} aria-hidden="true" />Pagas con QR en el siguiente paso.</li>
            <li><FileText size={18} aria-hidden="true" />Ahí también pones tu NIT o CI para la factura.</li>
          </Hints>
        </StickyAside>
      </SplitLayout>

      <Recommendations slug={payable[0]?.slug ?? items[0].slug} exclude={items.map((i) => i.slug)} />
    </Main>
  );
}

function Coupon({ coupon, onApply, subtotal }) {
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const theme = useTheme();
  // Cupón ganado en el raspa y gana: se ofrece aplicarlo con un toque
  const won = useScratchStore((s) => (s.status === "revealed" ? s.coupon : null));

  const apply = async (e, override) => {
    e?.preventDefault();
    const value = (override ?? code).trim();
    if (!value) return;
    const origin = originOf(e?.currentTarget); // la onda sale del cupón
    setLoading(true);
    setError("");
    try {
      onApply(await validateCoupon(value, subtotal));
      setCode("");
      celebrate({ origin, theme, size: "small" });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (coupon) {
    return (
      <Applied>
        <span><b>{coupon.code}</b> · {coupon.label}</span>
        <LinkButton onClick={() => onApply(null)}>Quitar</LinkButton>
      </Applied>
    );
  }
  return (
    <>
    {won && (
      <WonCoupon>
        <span>Ganaste el cupón <b>{won.code}</b> · {won.label}</span>
        <LinkButton onClick={(e) => apply(e, won.code)}>Aplicar</LinkButton>
      </WonCoupon>
    )}
    <CouponForm onSubmit={apply}>
      <label htmlFor="cupon" className="sr-only">Cupón de descuento</label>
      <Input id="cupon" placeholder="¿Tienes un cupón?" value={code} onChange={(e) => setCode(e.target.value)} $invalid={Boolean(error)} aria-describedby={error ? "cupon-err" : undefined} />
      <Button type="submit" variant="outline" loading={loading}>Aplicar</Button>
      {error && <CouponError id="cupon-err" role="alert">{error}</CouponError>}
    </CouponForm>
    </>
  );
}

function Recommendations({ slug, exclude }) {
  const { data } = useAsync(() => getProduct(slug), [slug]);
  const items = data?.related?.filter((p) => !exclude.includes(p.slug) && p.stock > 0).slice(0, 4) ?? [];
  if (!items.length) return null;
  return (
    <Recs>
      <SectionTitle>Completa tu pedido.</SectionTitle>
      <p>Productos que suelen comprarse junto con lo que llevas.</p>
      <ProductGrid>{items.map((p) => <ProductCard key={p.slug} product={p} />)}</ProductGrid>
    </Recs>
  );
}

function EmptyCart() {
  const { data } = useAsync(getHome, []);
  return (
    <Main>
      <Breadcrumbs items={[{ label: "Inicio", to: ROUTES.home }, { label: "Carrito" }]} />
      <EmptyState
        icon={ShoppingBag}
        title="Tu carrito está vacío."
        actions={
          <>
            <Button size="lg" to={ROUTES.search("")}>Ver productos</Button>
            <Button size="lg" variant="outline" to={ROUTES.favorites}>Ver mis favoritos</Button>
            <Button size="lg" variant="ghost" to={ROUTES.offers}>Ver ofertas ›</Button>
          </>
        }
      >
        Agrega productos para verlos aquí. Si guardaste algo antes, revisa tus favoritos.
      </EmptyState>
      {data && (
        <Recs>
          <SectionTitle>Lo más vendido.</SectionTitle>
          <ProductGrid>{data.bestSellers.map((p) => <ProductCard key={p.slug} product={p} />)}</ProductGrid>
        </Recs>
      )}
    </Main>
  );
}

const Title = styled(PageTitle)`margin-top: 1.25rem;`;
const NoteList = styled.ul`margin-top: 0.25rem; padding-left: 1.125rem; color: ${({ theme }) => theme.colors.primary};`;
const Lines = styled.div`margin-top: 0.75rem;`;
const Line = styled.div`
  display: flex; flex-wrap: wrap; align-items: center; gap: 1.25rem;
  padding: 1.25rem 0;
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  ${({ theme }) => theme.media.mobile} { gap: 0.875rem; }
`;
const Thumb = styled.div`
  flex-shrink: 0; width: 6.5rem; font-size: 0.75rem;
  > div { border: ${({ $out, theme }) => ($out ? `1px dashed ${theme.colors.sage}` : "0")}; }
  ${({ theme }) => theme.media.mobile} { width: 5rem; }
`;
const LineInfo = styled.div`
  flex: 1 1 13.75rem; min-width: 0;
  > a { font-size: 1.0625rem; font-weight: 600; color: ${({ theme }) => theme.colors.ink}; }
  > p { margin-top: 0.25rem; font-size: 0.875rem; color: ${({ theme }) => theme.colors.textSecondary}; }
`;
const OutName = styled.span`font-size: 1.0625rem; font-weight: 600; color: ${({ theme }) => theme.colors.textSecondary};`;
const OutText = styled.p`&& { font-weight: 600; color: ${({ theme }) => theme.colors.ink}; }`;
const NoteBadge = styled(Badge)`margin-top: 0.5rem;`;
const Heavy = styled.p`&& { margin-top: 0.5rem; font-size: 0.8125rem; }`;
const LineTotal = styled.div`width: 6.875rem; text-align: right; font-size: 1.125rem; font-weight: 700; letter-spacing: -0.02em;`;
const OutActions = styled.div`display: flex; flex-wrap: wrap; align-items: center; gap: 0.5rem;`;
const AsideTitle = styled.h2`font-size: 1.5rem; font-weight: 700; letter-spacing: -0.02em;`;
const Delivery = styled.fieldset`
  display: flex; flex-direction: column; gap: 0.625rem; margin-top: 1.25rem;
  legend { margin-bottom: 0.625rem; font-size: 0.875rem; font-weight: 600; }
`;
const Small = styled.span`display: block; margin-top: 0.125rem; font-size: 0.8125rem; color: ${({ theme }) => theme.colors.textSecondary};`;
const CouponForm = styled.form`
  display: flex; flex-wrap: wrap; gap: 0.5rem; margin-top: 1.25rem;
  input { flex: 1 1 10rem; height: 2.75rem; }
`;
const CouponError = styled.p`width: 100%; font-size: 0.8125rem; color: ${({ theme }) => theme.colors.danger};`;
const Applied = styled.div`
  display: flex; align-items: center; justify-content: space-between; gap: 0.75rem;
  margin-top: 1.25rem; padding: 0.75rem 1rem;
  border-radius: ${({ theme }) => theme.radii.sm};
  background: ${({ theme }) => theme.colors.surface};
  font-size: 0.875rem;
  b { font-weight: 700; }
`;
const Fine = styled.p`margin: 0.75rem 0 1.25rem; font-size: 0.8125rem; color: ${({ theme }) => theme.colors.textSecondary};`;
const Hints = styled.ul`
  list-style: none; padding: 0; margin: 1.25rem 0 0;
  display: flex; flex-direction: column; gap: 0.625rem;
  li { display: flex; align-items: center; gap: 0.625rem; font-size: 0.875rem; color: ${({ theme }) => theme.colors.textSecondary}; }
  svg { flex-shrink: 0; color: ${({ theme }) => theme.colors.primary}; }
`;
const Recs = styled.section`
  margin-top: 5rem;
  > p { margin: 0.5rem 0 2rem; font-size: 1.0625rem; color: ${({ theme }) => theme.colors.textSecondary}; }
  > h2 + div { margin-top: 2rem; }
`;
const WonCoupon = styled.div`
  display: flex; align-items: center; justify-content: space-between; gap: 0.75rem;
  margin-top: 1.25rem; padding: 0.75rem 1rem;
  border-radius: ${({ theme }) => theme.radii.sm};
  background: ${({ theme }) => theme.scratch.prizeBg};
  border: 1px dashed ${({ theme }) => theme.scratch.prizeBorder};
  font-size: 0.875rem;
  b { font-weight: 700; letter-spacing: 0.04em; }
`;
