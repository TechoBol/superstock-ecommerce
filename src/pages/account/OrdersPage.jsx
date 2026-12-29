import { useMemo, useState } from "react";
import styled from "styled-components";
import { Link } from "react-router-dom";
import { Search, Package } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Segmented } from "@/components/ui/Navigation";
import { Badge, EmptyState, PageLoader } from "@/components/ui/Feedback";
import { Picture } from "@/components/ui/Picture";
import { AccountHeader } from "@/components/account/AccountHeader";
import { useAsync } from "@/hooks/useAsync";
import { useDebounce } from "@/hooks/useDebounce";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { useReorder } from "@/hooks/useReorder";
import { cancelOrder, listOrders } from "@/services/orderService";
import { useAuthStore } from "@/stores/authStore";
import { notify } from "@/stores/uiStore";
import { ORDER_FILTERS, ORDER_STATUS } from "@/constants/orders";
import { ROUTES } from "@/constants/routes";
import { confirmAction } from "@/utils/confirm";
import { formatBs, pluralize } from "@/utils/format";
import { orderTotal } from "@/utils/orders";
import { slotLabel } from "@/utils/slots";

const STEP = 10;

export default function OrdersPage() {
  useDocumentTitle("Mis pedidos");
  const user = useAuthStore((s) => s.user);
  const { data: orders, loading, reload } = useAsync(listOrders, []);
  const [filter, setFilter] = useState("all");
  const [q, setQ] = useState("");
  const [limit, setLimit] = useState(STEP);
  const query = useDebounce(q.trim().toLowerCase(), 200);

  const visible = useMemo(() => {
    if (!orders) return [];
    const f = ORDER_FILTERS.find((x) => x.id === filter);
    return orders.filter(f.match).filter((o) => !query || o.code.toLowerCase().includes(query) || o.items.some((i) => i.name.toLowerCase().includes(query)));
  }, [orders, filter, query]);

  if (loading && !orders) return <PageLoader />;
  const sinceDate = new Date(user.customerSince ?? user.createdAt);
  const since = Number.isNaN(sinceDate.getTime()) ? null : sinceDate.toLocaleDateString("es-BO", { month: "long", year: "numeric" });

  return (
    <>
      <AccountHeader title="Mis pedidos." subtitle={`${pluralize(orders.length, "pedido", "pedidos")}${since ? ` desde ${since}` : ""}`} />
      <Toolbar>
        <Segmented
          label="Filtrar pedidos"
          value={filter}
          onChange={(v) => { setFilter(v); setLimit(STEP); }}
          options={ORDER_FILTERS.map((f) => ({ value: f.id, label: `${f.label} (${orders.filter(f.match).length})` }))}
        />
        <SearchBox>
          <Search size={18} aria-hidden="true" />
          <label htmlFor="ord-q" className="sr-only">Buscar pedido</label>
          <input id="ord-q" type="search" placeholder="Buscar por número o producto" value={q} onChange={(e) => setQ(e.target.value)} />
        </SearchBox>
      </Toolbar>

      {visible.length === 0 ? (
        <EmptyState compact icon={Package} title={orders.length ? "No hay pedidos con ese filtro." : "Aún no hiciste pedidos."} actions={!orders.length && <Button to={ROUTES.home}>Empezar a comprar</Button>} />
      ) : (
        <List>
          {visible.slice(0, limit).map((o) => <OrderRow key={o.code} order={o} onChanged={reload} />)}
        </List>
      )}
      {visible.length > limit && (
        <More><Button variant="outline" onClick={() => setLimit((l) => l + STEP)}>Ver pedidos anteriores</Button></More>
      )}
    </>
  );
}

function OrderRow({ order, onChanged }) {
  const { reorder, loading } = useReorder();
  const status = ORDER_STATUS[order.status];
  const names = order.items.map((i) => i.name);
  const summary = names.length > 2 ? `${names.slice(0, 2).join(", ")} y ${names.length - 2} más` : names.join(" y ");
  const d = order.delivery ?? {};

  const cancel = async () => {
    if (!confirmAction(`¿Cancelar el pedido ${order.code}? No se te cobra nada.`)) return;
    try {
      await cancelOrder(order.code);
      notify("Pedido cancelado");
      onChanged();
    } catch (err) {
      notify(err.message, "danger");
    }
  };

  let note = order.note;
  if (!note && order.status === "shipping") note = `${d.slot ? `Llega ${slotLabel(d.slot)}` : "En camino"}${d.address?.alias ? ` · Envío a ${d.address.alias}` : ""}`;

  return (
    <Row>
      <Head>
        <Link to={ROUTES.order(order.code)}><b>{order.code}</b></Link>
        <Badge $tone={status.tone}>{status.label}</Badge>
        <span>{new Date(order.createdAt).toLocaleDateString("es-BO", { day: "numeric", month: "short", year: "numeric" })}</span>
      </Head>
      <Body>
        <Thumbs>
          {order.items.slice(0, 3).map((i) => (
            <div key={`${i.slug}:${i.variant ?? ""}`}><Picture src={i.image} label={i.imageLabel?.replace("Foto ", "")} radius="md" /></div>
          ))}
        </Thumbs>
        <p>{summary}</p>
        <b>{formatBs(orderTotal(order))}</b>
        <Actions>
          {order.status === "pending_payment" && (
            <>
              <Button size="sm" to={ROUTES.payment(order.code)}>Pagar con QR</Button>
              <Button size="sm" variant="ghost" onClick={cancel}>Cancelar</Button>
            </>
          )}
          {["paid", "preparing", "ready", "shipping"].includes(order.status) && <Button size="sm" to={ROUTES.order(order.code)}>Seguir pedido</Button>}
          {order.invoiceUrl && <Button size="sm" variant="outline" href={order.invoiceUrl}>Factura</Button>}
          {["delivered", "picked_up", "cancelled"].includes(order.status) && (
            <Button size="sm" variant="outline" onClick={() => reorder(order)} loading={loading}>Comprar otra vez</Button>
          )}
        </Actions>
      </Body>
      {note && <Note>{note}</Note>}
    </Row>
  );
}

const Toolbar = styled.div`display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 1rem; margin-bottom: 1.5rem;`;
const SearchBox = styled.div`
  flex: 0 1 20rem; display: flex; align-items: center; gap: 0.5rem;
  height: 2.75rem; padding: 0 1rem; border-radius: ${({ theme }) => theme.radii.pill};
  background: ${({ theme }) => theme.colors.surface};
  svg { flex-shrink: 0; color: ${({ theme }) => theme.colors.primary}; }
  input { flex: 1; min-width: 0; border: 0; background: transparent; outline: none; font-size: 0.9375rem; }
`;
const List = styled.div`display: flex; flex-direction: column; gap: 0.875rem;`;
const Row = styled.article`
  padding: 1.25rem 1.5rem; border-radius: ${({ theme }) => theme.radii.xl};
  ${({ theme }) => theme.media.mobile} { padding: 1rem; }
  border: 1px solid ${({ theme }) => theme.colors.border};
`;
const Head = styled.div`
  display: flex; flex-wrap: wrap; align-items: center; gap: 0.625rem;
  a { color: ${({ theme }) => theme.colors.ink}; font-size: 1.0625rem; }
  b { font-weight: 700; }
  > span:last-child { margin-left: auto; font-size: 0.875rem; color: ${({ theme }) => theme.colors.textSecondary}; }
`;
const Body = styled.div`
  display: flex; flex-wrap: wrap; align-items: center; gap: 1rem; margin-top: 1rem;
  > p { flex: 1 1 14rem; min-width: 0; font-size: 0.9375rem; color: ${({ theme }) => theme.colors.textSecondary}; }
  > b { font-size: 1.125rem; font-weight: 700; white-space: nowrap; }
`;
const Thumbs = styled.div`display: flex; gap: 0.375rem; > div { width: 3.25rem; font-size: 0.5625rem; }`;
const Actions = styled.div`
  display: flex; flex-wrap: wrap; gap: 0.5rem;
  /* Celular: botones en 2 columnas parejas ("Pagar con QR · Cancelar", "Factura · Comprar otra vez") */
  ${({ theme }) => theme.media.mobile} {
    flex: 1 1 100%; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr));
    > * { width: 100%; min-width: 0; }
    > :only-child { grid-column: 1 / -1; }
  }
`;
const Note = styled.p`
  margin-top: 0.875rem; padding-top: 0.75rem; border-top: 1px solid ${({ theme }) => theme.colors.borderSoft};
  font-size: 0.875rem; color: ${({ theme }) => theme.colors.textSecondary};
`;
const More = styled.div`display: flex; justify-content: center; margin-top: 2rem;`;
