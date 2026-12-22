import { useState } from "react";
import styled from "styled-components";
import { CheckRow, Input } from "@/components/ui/Form";
import { LinkButton, Button } from "@/components/ui/Button";

const DELIVERY = { home: "Envío a domicilio", pickup: "Retiro en tienda" };
const AVAILABILITY = { inStock: "Solo en stock", onSale: "En oferta" };

/**
 * Columna de filtros (y su versión en el panel de móvil).
 * facets: definiciones de la categoría · counts: conteos que devuelve el API.
 */
export function FiltersPanel({ facets, counts, f, total, onApply, showDelivery = true }) {
  return (
    <div>
      <Head>
        <h2>Filtros</h2>
        {f.activeCount > 0 && <LinkButton onClick={f.clear}>Limpiar todo</LinkButton>}
      </Head>

      {facets.map((facet) => {
        const options = counts?.[facet.key] ?? [];
        if (!options.length) return null;
        return (
          <Group key={facet.key}>
            <legend>{facet.label}</legend>
            {options.map((o) => (
              <Option key={o.value} label={o.value} count={o.count} checked={f.filters[facet.key]?.includes(o.value)} onChange={() => f.toggleValue(facet.key, o.value)} />
            ))}
          </Group>
        );
      })}

      <PriceRange key={`${f.min}-${f.max}`} f={f} />

      {showDelivery && counts?.delivery && (
        <Group>
          <legend>Entrega</legend>
          {counts.delivery.map((o) => (
            <Option key={o.value} label={DELIVERY[o.value]} count={o.count} checked={f.delivery.includes(o.value)} onChange={() => f.toggleValue("delivery", o.value)} />
          ))}
        </Group>
      )}

      {counts?.availability && (
        <Group>
          <legend>Disponibilidad</legend>
          {counts.availability.map((o) => {
            const key = o.value === "inStock" ? "stock" : "sale";
            const checked = o.value === "inStock" ? f.inStock : f.onSale;
            return <Option key={o.value} label={AVAILABILITY[o.value]} count={o.count} checked={checked} onChange={() => f.setValue(key, !checked)} />;
          })}
        </Group>
      )}

      {onApply && <Button block size="lg" onClick={onApply}>Ver {total} resultados</Button>}
    </div>
  );
}

function Option({ label, count, checked, onChange }) {
  return (
    <OptionRow>
      <span>
        <input type="checkbox" checked={Boolean(checked)} onChange={onChange} />
        {label}
      </span>
      <Count>{count}</Count>
    </OptionRow>
  );
}

/** Precio mínimo/máximo: se aplica al salir del campo o con Enter. */
function PriceRange({ f }) {
  const [min, setMin] = useState(f.min);
  const [max, setMax] = useState(f.max);
  const apply = () => {
    f.setValue("min", min);
    f.setValue("max", max);
  };
  const onKey = (e) => e.key === "Enter" && apply();
  return (
    <Group>
      <legend>Precio (Bs.)</legend>
      <PriceRow>
        <label>
          <small>Mínimo</small>
          <Input type="number" inputMode="numeric" min="0" value={min} onChange={(e) => setMin(e.target.value)} onBlur={apply} onKeyDown={onKey} placeholder="0" />
        </label>
        <span aria-hidden="true">–</span>
        <label>
          <small>Máximo</small>
          <Input type="number" inputMode="numeric" min="0" value={max} onChange={(e) => setMax(e.target.value)} onBlur={apply} onKeyDown={onKey} placeholder="Sin límite" />
        </label>
      </PriceRow>
    </Group>
  );
}

const Head = styled.div`
  display: flex; align-items: center; justify-content: space-between;
  padding-bottom: 1rem;
  h2 { font-size: 1.1875rem; font-weight: 700; letter-spacing: -0.02em; }
  button { font-size: 0.875rem; }
`;
const Group = styled.fieldset`
  padding: 1.25rem 0;
  border-top: 1px solid ${({ theme }) => theme.colors.border};
  legend { float: left; width: 100%; margin-bottom: 0.5rem; font-size: 0.9375rem; font-weight: 600; }
  > :nth-child(2) { clear: both; }
`;
const OptionRow = styled(CheckRow)`
  justify-content: space-between;
  > span { display: flex; align-items: center; gap: 0.625rem; }
`;
const Count = styled.span`font-size: 0.8125rem; color: ${({ theme }) => theme.colors.textMuted};`;
const PriceRow = styled.div`
  clear: both;
  display: flex; align-items: flex-end; gap: 0.5rem;
  label { flex: 1; }
  small { display: block; margin-bottom: 0.25rem; font-size: 0.75rem; color: ${({ theme }) => theme.colors.textSecondary}; }
  input { height: 2.75rem; }
  > span { padding-bottom: 0.75rem; color: ${({ theme }) => theme.colors.textSecondary}; }
`;
