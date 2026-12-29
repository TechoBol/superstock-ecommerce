import styled from "styled-components";
import { Link } from "react-router-dom";
import { Picture } from "@/components/ui/Picture";
import { ROUTES } from "@/constants/routes";
import { formatBs } from "@/utils/format";

/** Productos de un pedido: foto, nombre, cantidad × precio y total de la línea. */
export function OrderLines({ items }) {
  return (
    <List>
      {items.map((i) => (
        <li key={`${i.slug}:${i.variant ?? ""}`}>
          <Thumb><Picture src={i.image} label={i.imageLabel?.replace("Foto ", "")} radius="lg" /></Thumb>
          <div>
            <Link to={ROUTES.product(i.slug)}>{i.name}</Link>
            <span>{i.qty} × {formatBs(i.price)}{i.variant ? ` · ${i.variant}` : ""}</span>
          </div>
          <b>{formatBs(i.qty * i.price)}</b>
        </li>
      ))}
    </List>
  );
}

const List = styled.ul`
  list-style: none; padding: 0; margin: 0;
  li { display: flex; align-items: center; gap: 1rem; padding: 1rem 0; border-bottom: 1px solid ${({ theme }) => theme.colors.border}; }
  li:last-child { border-bottom: 0; }
  li > div { flex: 1; min-width: 0; }
  a { font-size: 0.9375rem; font-weight: 600; color: ${({ theme }) => theme.colors.ink}; overflow-wrap: anywhere; }
  span { display: block; margin-top: 0.125rem; font-size: 0.875rem; color: ${({ theme }) => theme.colors.textSecondary}; }
  b { font-size: 1rem; font-weight: 700; white-space: nowrap; }
`;
const Thumb = styled.div`&& { flex: 0 0 4.5rem; } width: 4.5rem; font-size: 0.6875rem;`;
