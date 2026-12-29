import { useState } from "react";
import styled from "styled-components";
import { Link } from "react-router-dom";
import { User, Building2, Plus, FileDown, FileText } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input, Select, Field, FormGrid, CheckRow } from "@/components/ui/Form";
import { EmptyState, PageLoader, Notice } from "@/components/ui/Feedback";
import { AccountHeader, AccountCard } from "@/components/account/AccountHeader";
import { SavedCard } from "@/components/account/SavedCard";
import { useAsync } from "@/hooks/useAsync";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { billingService } from "@/services/accountService";
import { listOrders } from "@/services/orderService";
import { notify } from "@/stores/uiStore";
import { DOC_TYPES, docLabel } from "@/constants/billing";
import { ROUTES } from "@/constants/routes";
import { confirmAction } from "@/utils/confirm";
import { formatBs } from "@/utils/format";
import { orderTotal } from "@/utils/orders";
import { isEmail, isNitOrCi } from "@/utils/validators";

const EMPTY = { alias: "", docType: "NIT", number: "", complement: "", name: "", email: "", default: false };
const INVOICED = ["paid", "preparing", "ready", "shipping", "delivered", "picked_up"];

export default function BillingProfilesPage() {
  useDocumentTitle("Datos de facturación");
  const { data: rows, loading, reload } = useAsync(billingService.list, []);
  const { data: orders } = useAsync(listOrders, []);
  const [editing, setEditing] = useState(null);

  if (loading && !rows) return <PageLoader />;

  const run = async (fn, msg) => {
    try {
      await fn();
      await reload();
      if (msg) notify(msg);
    } catch (err) {
      notify(err.message, "danger");
    }
  };

  const invoices = (orders ?? []).filter((o) => o.billing && INVOICED.includes(o.status));

  return (
    <>
      <AccountHeader title="Datos de facturación." subtitle="Guarda tus NIT o CI para elegirlos en un clic al pagar." />

      {rows.map((b) => (
        <SavedCard
          key={b.id}
          icon={b.docType === "NIT" ? Building2 : User}
          title={b.alias}
          badge={b.default ? "Predeterminado" : null}
          onEdit={() => setEditing(b)}
          onRemove={() => confirmAction(`¿Eliminar "${b.alias}"?`) && run(() => billingService.remove(b.id), "Datos eliminados")}
          onMain={!b.default ? () => run(() => billingService.setMain(b.id), `"${b.alias}" se usará por defecto`) : null}
          mainLabel="Usar por defecto"
        >
          {docLabel(b)} · {b.name}
          {b.email && <><br />Factura a: {b.email}</>}
        </SavedCard>
      ))}

      {editing ? (
        <FormCard>
          <BillingForm
            key={editing.id ?? "new"}
            initial={editing}
            onCancel={() => setEditing(null)}
            onSave={(row) => run(async () => { await billingService.save(row); setEditing(null); }, row.id ? "Datos actualizados" : "Datos guardados")}
          />
        </FormCard>
      ) : (
        <Add><Button variant="outline" onClick={() => setEditing(EMPTY)}><Plus size={18} aria-hidden="true" />Agregar NIT o CI</Button></Add>
      )}

      <Invoices>
        <h2>Mis facturas</h2>
        <p>Todas las facturas electrónicas emitidas por tus compras. También te llegan al correo.</p>
        {orders && invoices.length === 0 ? (
          <EmptyState compact icon={FileText} title="Aún no tienes facturas." />
        ) : (
          <TableWrap>
            <table>
              <thead><tr><th scope="col">Fecha</th><th scope="col">Pedido</th><th scope="col">Facturado a</th><th scope="col">Monto</th><th scope="col">Factura</th></tr></thead>
              <tbody>
                {invoices.map((o) => (
                  <tr key={o.code}>
                    <td data-label="Fecha">{new Date(o.createdAt).toLocaleDateString("es-BO", { day: "numeric", month: "short", year: "numeric" })}</td>
                    <td data-label="Pedido"><Link to={ROUTES.order(o.code)}>{o.code}</Link></td>
                    <td data-label="Facturado a"><span>{o.billing.name}<small>{docLabel(o.billing)}</small></span></td>
                    <td data-label="Monto">{formatBs(orderTotal(o))}</td>
                    <td data-label="Factura">
                      {o.invoiceUrl ? (
                        <a href={o.invoiceUrl} target="_blank" rel="noreferrer" aria-label={`Factura PDF del pedido ${o.code}`}><FileDown size={16} aria-hidden="true" />PDF</a>
                      ) : (
                        <Muted>Enviada a tu correo</Muted>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableWrap>
        )}
      </Invoices>
    </>
  );
}

function BillingForm({ initial, onSave, onCancel }) {
  const [f, setF] = useState(initial);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!isNitOrCi(f.number)) errs.number = "Revisa el número: solo dígitos.";
    if (!f.name.trim()) errs.name = "Escribe el nombre o razón social.";
    if (f.email && !isEmail(f.email)) errs.email = "Revisa el correo.";
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setSaving(true);
    await onSave({ ...f, alias: f.alias.trim() || (f.docType === "NIT" ? f.name : "A mi nombre") });
    setSaving(false);
  };

  return (
    <form onSubmit={submit} noValidate>
      <h2>{initial.id ? `Editar "${initial.alias}"` : "Agregar NIT o CI"}</h2>
      <FormGrid>
        <Field label="Tipo de documento">
          {(p) => <Select {...p} value={f.docType} onChange={set("docType")}>{DOC_TYPES.map((d) => <option key={d.value} value={d.value}>{d.label}</option>)}</Select>}
        </Field>
        <Field label="Número" error={errors.number}>{(p) => <Input {...p} inputMode="numeric" value={f.number} onChange={set("number")} />}</Field>
        {f.docType === "CI" && <Field label="Complemento" optional>{(p) => <Input {...p} maxLength={3} value={f.complement} onChange={set("complement")} />}</Field>}
        <Field label={f.docType === "NIT" ? "Razón social" : "Nombre completo"} error={errors.name}>{(p) => <Input {...p} value={f.name} onChange={set("name")} />}</Field>
        <Field label="Correo para la factura" optional error={errors.email}>{(p) => <Input {...p} type="email" value={f.email} onChange={set("email")} />}</Field>
        <Field label="Nombre para reconocerlo" optional hint="Ej. Mi trabajo, Taller">{(p) => <Input {...p} value={f.alias} onChange={set("alias")} />}</Field>
      </FormGrid>
      <CheckRow><input type="checkbox" checked={f.default} onChange={set("default")} />Usar por defecto al pagar</CheckRow>
      <Notice tone="warning">Revisa bien el número: una factura emitida no se puede corregir, solo anular.</Notice>
      <Buttons>
        <Button type="submit" loading={saving}>Guardar</Button>
        <Button variant="ghost" onClick={onCancel}>Cancelar</Button>
      </Buttons>
    </form>
  );
}

const FormCard = styled(AccountCard)`margin-top: 1.5rem; form { display: flex; flex-direction: column; gap: 1.125rem; }`;
const Add = styled.div`margin-top: 1.25rem;`;
const Buttons = styled.div`display: flex; flex-wrap: wrap; gap: 0.75rem;`;
const Invoices = styled.section`
  margin-top: 3.5rem;
  h2 { font-size: 1.75rem; font-weight: 700; letter-spacing: -0.03em; }
  > p { margin-top: 0.375rem; font-size: 0.9375rem; color: ${({ theme }) => theme.colors.textSecondary}; }
`;
const TableWrap = styled.div`
  margin-top: 1.25rem; overflow-x: auto;
  table { width: 100%; min-width: 36rem; border-collapse: collapse; font-size: 0.9375rem; }
  th { padding: 0.75rem 0.75rem; text-align: left; font-size: 0.8125rem; font-weight: 600; color: ${({ theme }) => theme.colors.textSecondary}; border-bottom: 1px solid ${({ theme }) => theme.colors.border}; }
  td { padding: 0.875rem 0.75rem; border-bottom: 1px solid ${({ theme }) => theme.colors.borderSoft}; vertical-align: top; }
  td small { display: block; font-size: 0.8125rem; color: ${({ theme }) => theme.colors.textSecondary}; }
  td a { display: inline-flex; align-items: center; gap: 0.375rem; font-weight: 600; }

  /* Celular: una tarjeta por factura (sin deslizar de costado) */
  ${({ theme }) => theme.media.mobile} {
    overflow: visible;
    table { min-width: 0; }
    thead { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); }
    tbody { display: flex; flex-direction: column; gap: 0.625rem; }
    tr { display: block; padding: 0.375rem 1rem; border-radius: ${({ theme }) => theme.radii.lg}; background: ${({ theme }) => theme.colors.surfaceAlt}; }
    td { display: flex; justify-content: space-between; align-items: baseline; gap: 1rem; padding: 0.5rem 0; text-align: right; }
    td:last-child { border-bottom: 0; }
    td::before { content: attr(data-label); flex-shrink: 0; text-align: left; font-size: 0.8125rem; font-weight: 600; color: ${({ theme }) => theme.colors.textMuted}; }
    td > span { min-width: 0; overflow-wrap: anywhere; }
  }
`;
const Muted = styled.span`font-size: 0.8125rem; color: ${({ theme }) => theme.colors.textMuted};`;
