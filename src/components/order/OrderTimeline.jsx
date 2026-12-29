import styled, { css } from "styled-components";
import { Check } from "lucide-react";
import { slotLabel } from "@/utils/slots";
import { formatBs } from "@/utils/format";
import { orderTotal } from "@/utils/orders";

const time = (iso) => {
  if (!iso) return "";
  const d = new Date(iso);
  const today = d.toDateString() === new Date().toDateString();
  const hm = d.toLocaleTimeString("es-BO", { hour: "2-digit", minute: "2-digit" });
  return today ? `Hoy, ${hm}` : `${d.toLocaleDateString("es-BO", { weekday: "short", day: "numeric", month: "short" }).replace(".", "")}, ${hm}`;
};

const ORDER = ["pending_payment", "payment_review", "paid", "preparing", "ready", "shipping", "delivered", "picked_up"];

/** Pasos del pedido: pago → preparación → en camino / listo → entregado / retirado. */
export function OrderTimeline({ order }) {
  const pickup = order.delivery?.method === "pickup";
  const reached = (status) => ORDER.indexOf(order.status) >= ORDER.indexOf(status);
  const addr = order.delivery?.address;

  const steps = [
    { title: "Pago confirmado", text: order.status === "payment_review" ? "Recibimos tu pago: lo estamos revisando" : order.paidAt ? `${time(order.paidAt)} · QR · ${formatBs(orderTotal(order))}` : "Esperando tu pago con QR", done: reached("paid") },
    { title: "Preparando tu pedido", text: order.preparedAt ? `Listo ${time(order.preparedAt)}` : "Lo estamos alistando en la tienda", done: reached("preparing") || Boolean(order.preparedAt) },
    pickup
      ? { title: "Listo para retirar", text: "Te avisamos por WhatsApp", done: reached("ready") }
      : { title: "En camino", text: order.shippedAt ? `Salió ${time(order.shippedAt)}${order.delivery?.driver ? ` · ${order.delivery.driver}` : ""}` : order.delivery?.slot ? `Llega ${slotLabel(order.delivery.slot)}` : "Coordinamos el día por WhatsApp", done: reached("shipping") },
    pickup
      ? { title: "Retirado", text: "En la tienda", done: order.status === "picked_up" }
      : { title: "Entregado", text: addr ? `${addr.street}, ${addr.zone}` : "", done: order.status === "delivered" },
  ];
  const current = steps.findIndex((s) => !s.done);

  return (
    <List>
      {steps.map((s, i) => (
        <Step key={s.title} $state={s.done ? "done" : i === current ? "current" : "todo"} aria-current={i === current ? "step" : undefined}>
          <Dot>{s.done ? <Check size={14} strokeWidth={3} aria-hidden="true" /> : null}</Dot>
          <Body>
            <b>{s.title}</b>
            {s.text && <span>{s.text}</span>}
          </Body>
        </Step>
      ))}
    </List>
  );
}

const List = styled.ol`list-style: none; padding: 0; margin: 0;`;
/* El círculo mide lo mismo que la línea del título: quedan centrados entre sí.
   box-sizing: el borde de "actual" / "pendiente" no lo agranda. */
const Dot = styled.span`
  position: relative; z-index: 1;
  flex-shrink: 0; width: 1.5rem; height: 1.5rem;
  box-sizing: border-box;
  display: grid; place-items: center; border-radius: 50%;
  svg { display: block; }
`;
/* Solo el texto del paso (antes "span" también le pegaba al círculo y lo descentraba) */
const Body = styled.div`
  min-width: 0;
  b { display: block; font-size: 0.9375rem; font-weight: 600; line-height: 1.5rem; }
  span { display: block; margin-top: 0.125rem; font-size: 0.875rem; line-height: 1.45; color: ${({ theme }) => theme.colors.textSecondary}; }
`;
const Step = styled.li`
  position: relative;
  display: flex; gap: 0.875rem;
  padding-bottom: 1.5rem;
  &:last-child { padding-bottom: 0; }
  &:not(:last-child)::before {
    content: ""; position: absolute; left: calc(0.75rem - 1px); top: 1.5rem; bottom: 0; width: 2px;
    background: ${({ theme, $state }) => ($state === "done" ? theme.colors.primaryBg : theme.colors.border)};
  }
  ${Dot} {
    ${({ theme, $state }) =>
      $state === "done"
        ? css`background: ${theme.colors.primaryBg}; color: ${theme.colors.onPrimary};`
        : $state === "current"
          ? css`background: ${theme.colors.bg}; border: 2px solid ${theme.colors.primary};`
          : css`background: ${theme.colors.bg}; border: 2px solid ${theme.colors.border};`}
  }
  ${({ $state, theme }) => $state === "todo" && css`b { color: ${theme.colors.textSecondary}; font-weight: 500; }`}
`;
