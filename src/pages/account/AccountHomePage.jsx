import styled from "styled-components";
import { Link } from "react-router-dom";
import { Package, Heart, MapPin, FileText, User, Shield, ChevronRight } from "lucide-react";
import { Button, TextLink } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Feedback";
import { Picture } from "@/components/ui/Picture";
import { AccountHeader } from "@/components/account/AccountHeader";
import { useAsync } from "@/hooks/useAsync";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { useReorder } from "@/hooks/useReorder";
import { addressService, billingService } from "@/services/accountService";
import { listOrders } from "@/services/orderService";
import { useAuthStore } from "@/stores/authStore";
import { useFavoritesStore } from "@/stores/favoritesStore";
import { ORDER_FILTERS, ORDER_STATUS } from "@/constants/orders";
import { ROUTES } from "@/constants/routes";
import { useStoreInfo } from "@/hooks/useStoreInfo";
import { formatBs, pluralize } from "@/utils/format";
import { orderTotal } from "@/utils/orders";
import { slotLabel } from "@/utils/slots";

const isActive = ORDER_FILTERS.find((f) => f.id === "active").match;

export default function AccountHomePage() {
  useDocumentTitle("Mi cuenta");
  const user = useAuthStore((s) => s.user);
  const favorites = useFavoritesStore((s) => s.items);
  const { data } = useAsync(() => Promise.all([listOrders(), addressService.list(), billingService.list()]), []);
  const [orders, addresses, profiles] = data ?? [];
  const active = orders?.find(isActive);
  const mainAddress = addresses?.find((a) => a.main);

  const shortcuts = [
    { to: ROUTES.accountOrders, icon: Package, title: "Mis pedidos", text: orders && `${pluralize(orders.length, "pedido", "pedidos")} · ${orders.filter(isActive).length} en curso` },
    { to: ROUTES.favorites, icon: Heart, title: "Favoritos", text: pluralize(favorites.length, "producto", "productos") },
    { to: ROUTES.accountAddresses, icon: MapPin, title: "Direcciones", text: addresses && `${addresses.length} ${addresses.length === 1 ? "guardada" : "guardadas"}${mainAddress ? ` · ${mainAddress.alias} es la principal` : ""}` },
    { to: ROUTES.accountBilling, icon: FileText, title: "Datos de facturación", text: profiles && `${profiles.length} NIT/CI ${profiles.length === 1 ? "guardado" : "guardados"}` },
    { to: ROUTES.accountProfile, icon: User, title: "Datos personales", text: "Nombre, correo y celular" },
    { to: ROUTES.accountSecurity, icon: Shield, title: "Seguridad", text: "Contraseña y dispositivos" },
  ];

  return (
    <>
      <AccountHeader title={`Hola, ${user.firstName}.`} subtitle="Desde aquí manejas tus pedidos, direcciones, facturas y datos." />
      {active && <ActiveOrder order={active} />}
      <Shortcuts>
        {shortcuts.map(({ to, icon: Icon, title, text }) => (
          <Shortcut key={to} to={to}>
            <Icon size={22} aria-hidden="true" />
            <span><b>{title}</b>{text ?? "Cargando…"}</span>
            <ChevronRight size={18} aria-hidden="true" />
          </Shortcut>
        ))}
      </Shortcuts>
      {orders && <BuyAgain orders={orders} />}
    </>
  );
}

function ActiveOrder({ order }) {
  const store = useStoreInfo();
  const status = ORDER_STATUS[order.status];
  const names = order.items.map((i) => i.name);
  const summary = names.length > 2 ? `${names.slice(0, 2).join(", ")} y ${names.length - 2} más` : names.join(" y ");
  const d = order.delivery ?? {};
  return (
    <Active>
      <Top>
        <span>Pedido en curso · {order.code}</span>
        <Badge $tone="onDark">{status.label}</Badge>
      </Top>
      <h2>
        {order.status === "pending_payment"
          ? "Falta tu pago con QR"
          : d.method === "pickup"
            ? "Retiro en tienda"
            : d.slot ? `Llega ${slotLabel(d.slot)}` : "Coordinamos la entrega por WhatsApp"}
      </h2>
      <p>{summary} · {formatBs(orderTotal(order))}</p>
      <Ctas>
        {order.status === "pending_payment" ? (
          <Button variant="light" to={ROUTES.payment(order.code)}>Pagar con QR</Button>
        ) : (
          <Button variant="light" to={ROUTES.order(order.code)}>Seguir mi pedido</Button>
        )}
        {d.driver && order.status === "shipping" && (
          <Button variant="outline" onDark href={`${store.whatsappUrl}?text=${encodeURIComponent(`Hola, soy cliente del pedido ${order.code}.`)}`}>Escribir al repartidor</Button>
        )}
      </Ctas>
    </Active>
  );
}

function BuyAgain({ orders }) {
  const { reorder } = useReorder();
  const seen = new Set();
  const items = orders
    .filter((o) => ["delivered", "picked_up"].includes(o.status))
    .flatMap((o) => o.items.map((i) => ({ ...i, date: o.createdAt })))
    .filter((i) => (seen.has(i.slug) ? false : seen.add(i.slug)))
    .slice(0, 3);
  if (!items.length) return null;
  return (
    <Again>
      <AgainHead>
        <h2>Vuelve a comprar</h2>
        <TextLink to={ROUTES.accountOrders}>Ver todos mis pedidos</TextLink>
      </AgainHead>
      <AgainGrid>
        {items.map((i) => (
          <article key={i.slug}>
            <Link to={ROUTES.product(i.slug)}><Picture src={i.image} label={i.imageLabel} ratio="4 / 3" radius="lg" /></Link>
            <h3><Link to={ROUTES.product(i.slug)}>{i.name}</Link></h3>
            <p>Comprado el {new Date(i.date).toLocaleDateString("es-BO", { day: "numeric", month: "short" })}</p>
            <Row>
              <b>{formatBs(i.price)}</b>
              <Button size="sm" variant="outline" onClick={() => reorder({ items: [{ ...i, qty: 1 }] })}>Comprar otra vez</Button>
            </Row>
          </article>
        ))}
      </AgainGrid>
    </Again>
  );
}

const Active = styled.section`
  padding: 2rem; border-radius: ${({ theme }) => theme.radii["2xl"]};
  background: ${({ theme }) => theme.colors.inkBg}; color: ${({ theme }) => theme.colors.onDarkStrong};
  h2 { margin-top: 0.75rem; font-size: 1.75rem; font-weight: 700; letter-spacing: -0.03em; color: ${({ theme }) => theme.colors.onPrimary}; }
  > p { margin-top: 0.375rem; font-size: 0.9375rem; color: ${({ theme }) => theme.colors.onDark}; }
  ${({ theme }) => theme.media.mobile} { padding: 1.5rem 1.25rem; h2 { font-size: 1.375rem; } }
`;
const Top = styled.div`
  display: flex; flex-wrap: wrap; align-items: center; gap: 0.625rem;
  > span { font-size: 0.875rem; font-weight: 600; color: ${({ theme }) => theme.colors.onDark}; }
`;
const Ctas = styled.div`
  display: flex; flex-wrap: wrap; gap: 0.75rem; margin-top: 1.5rem;
  ${({ theme }) => theme.media.mobile} { > * { flex: 1 1 100%; } }
`;
const Shortcuts = styled.div`
  display: grid; grid-template-columns: repeat(auto-fill, minmax(15rem, 1fr)); gap: 0.875rem;
  margin-top: 1.5rem;
`;
const Shortcut = styled(Link)`
  display: flex; align-items: center; gap: 0.875rem;
  padding: 1.25rem; border-radius: ${({ theme }) => theme.radii.xl};
  border: 1px solid ${({ theme }) => theme.colors.border};
  color: ${({ theme }) => theme.colors.ink};
  > svg:first-child { flex-shrink: 0; color: ${({ theme }) => theme.colors.primary}; }
  > svg:last-child { flex-shrink: 0; color: ${({ theme }) => theme.colors.textMuted}; }
  span { flex: 1; min-width: 0; font-size: 0.8125rem; color: ${({ theme }) => theme.colors.textSecondary}; }
  b { display: block; margin-bottom: 0.125rem; font-size: 1rem; font-weight: 600; color: ${({ theme }) => theme.colors.ink}; }
  &:hover { background: ${({ theme }) => theme.colors.surfaceAlt}; color: ${({ theme }) => theme.colors.ink}; }
`;
const Again = styled.section`margin-top: 3.5rem;`;
const AgainHead = styled.div`
  display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 0.75rem;
  h2 { font-size: 1.75rem; font-weight: 700; letter-spacing: -0.03em; }
`;
const AgainGrid = styled.div`
  display: grid; grid-template-columns: repeat(auto-fill, minmax(13.75rem, 1fr)); gap: 1.25rem;
  margin-top: 1.5rem;
  article { font-size: 0.8125rem; }
  h3 { margin-top: 0.875rem; font-size: 1rem; font-weight: 600; line-height: 1.35; a { color: ${({ theme }) => theme.colors.ink}; } }
  p { margin-top: 0.25rem; color: ${({ theme }) => theme.colors.textSecondary}; }
  h3 { overflow-wrap: anywhere; }
  /* Celular: tarjetas que se deslizan de costado, de borde a borde */
  ${({ theme }) => theme.media.mobile} {
    grid-template-columns: none; grid-auto-flow: column; grid-auto-columns: 11.5rem; gap: 0.875rem;
    overflow-x: auto; scroll-snap-type: x mandatory; scroll-padding-inline: 1rem;
    margin-inline: -1rem; padding: 0 1rem 0.25rem;
    scrollbar-width: none; &::-webkit-scrollbar { display: none; }
    article { scroll-snap-align: start; display: flex; flex-direction: column; }
    h3 { font-size: 0.9375rem; }
  }
`;
const Row = styled.div`
  display: flex; align-items: center; justify-content: space-between; gap: 0.5rem; margin-top: 0.75rem;
  b { font-size: 1.0625rem; font-weight: 700; white-space: nowrap; }
  ${({ theme }) => theme.media.mobile} { flex-direction: column; align-items: stretch; margin-top: auto; padding-top: 0.75rem; > button { width: 100%; } }
`;
