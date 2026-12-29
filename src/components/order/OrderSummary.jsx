import styled from "styled-components";
import { Link } from "react-router-dom";
import { Picture } from "@/components/ui/Picture";
import { ROUTES } from "@/constants/routes";
import { formatBs } from "@/utils/format";

/**
 * Panel "Tu pedido": productos + subtotal, envío, descuento y total.
 * Lo usan el checkout, el pago y la confirmación.
 */
export function OrderSummary({ items, totals, editable, footer, title = "Tu pedido" }) {
  return (
    <Box>
      <Head>
        <h2>{title}</h2>
        {editable && <Link to={ROUTES.cart}>Editar carrito</Link>}
      </Head>
      <Lines>
        {items.map((i) => (
          <li key={i.key ?? i.slug}>
            <Thumb><Picture src={i.image} label={i.imageLabel?.replace("Foto ", "")} radius="0.875rem" /></Thumb>
            <div>
              <b>{i.name}</b>
              <span>{i.qty} × {formatBs(i.price)}{i.variant ? ` · ${i.variant}` : ""}</span>
            </div>
            <strong>{formatBs(i.qty * i.price)}</strong>
          </li>
        ))}
      </Lines>
      <TotalsTable totals={totals} />
      <Fine>Precios con factura incluida</Fine>
      {footer}
    </Box>
  );
}

/** Filas de subtotal / envío / descuento / total (también las usa el carrito). */
export function TotalsTable({ totals, shippingLabel }) {
  return (
    <Totals>
      <div><span>Subtotal ({totals.units} {totals.units === 1 ? "unidad" : "unidades"})</span><span>{formatBs(totals.subtotal)}</span></div>
      <div><span>Envío</span><span>{shippingLabel ?? (totals.shippingPending ? "Según distancia" : totals.shipping ? formatBs(totals.shipping) : "Gratis")}</span></div>
      {totals.discount > 0 && <div><span>Descuento</span><span>− {formatBs(totals.discount)}</span></div>}
      <Total><span>Total</span><span>{formatBs(totals.total)}</span></Total>
    </Totals>
  );
}

const Box = styled.aside`
  position: sticky;
  top: 1.5rem;
  padding: 1.75rem;
  border-radius: ${({ theme }) => theme.radii["2xl"]};
  background: ${({ theme }) => theme.colors.surfaceAlt};
  ${({ theme }) => theme.media.mobile} { padding: 1.25rem; position: static; }
`;
const Head = styled.div`
  display: flex; align-items: baseline; justify-content: space-between; gap: 1rem;
  h2 { font-size: 1.375rem; font-weight: 700; letter-spacing: -0.02em; }
  a { font-size: 0.875rem; font-weight: 600; }
`;
const Lines = styled.ul`
  list-style: none; padding: 0; margin: 1.25rem 0 0;
  display: flex; flex-direction: column; gap: 0.875rem;
  li { display: flex; align-items: center; gap: 0.875rem; }
  li > div { flex: 1; min-width: 0; }
  b { display: block; font-size: 0.875rem; font-weight: 600; line-height: 1.35; overflow-wrap: anywhere; }
  span { display: block; margin-top: 0.125rem; font-size: 0.8125rem; color: ${({ theme }) => theme.colors.textSecondary}; }
  strong { font-size: 0.9375rem; font-weight: 600; white-space: nowrap; }
`;
const Thumb = styled.div`&& { flex: 0 0 3.5rem; } width: 3.5rem; font-size: 0.625rem;`;
const Totals = styled.div`
  margin-top: 1.25rem; padding-top: 1.25rem;
  border-top: 1px solid ${({ theme }) => theme.colors.border};
  display: flex; flex-direction: column; gap: 0.625rem;
  > div { display: flex; justify-content: space-between; gap: 1rem; font-size: 0.9375rem; }
  > div > span:first-child { color: ${({ theme }) => theme.colors.textSecondary}; }
`;
const Total = styled.div`
  && { margin-top: 0.375rem; padding-top: 0.875rem; border-top: 1px solid ${({ theme }) => theme.colors.border}; font-size: 1.25rem; font-weight: 700; }
  && > span:first-child { color: ${({ theme }) => theme.colors.ink}; }
`;
const Fine = styled.p`margin-top: 0.5rem; font-size: 0.8125rem; color: ${({ theme }) => theme.colors.textSecondary};`;
