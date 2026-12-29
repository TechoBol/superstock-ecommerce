import { useState } from "react";
import styled from "styled-components";
import { Home, Building2, MapPin, Plus } from "lucide-react";
import { Button, LinkButton } from "@/components/ui/Button";
import { DeliveryHint, MapPickerModal } from "@/components/map/MapPicker";
import { Input, Field, FormGrid, CheckRow } from "@/components/ui/Form";
import { EmptyState, PageLoader } from "@/components/ui/Feedback";
import { AccountHeader, AccountCard } from "@/components/account/AccountHeader";
import { SavedCard } from "@/components/account/SavedCard";
import { useAsync } from "@/hooks/useAsync";
import { confirmAction } from "@/utils/confirm";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { addressService } from "@/services/accountService";
import { notify } from "@/stores/uiStore";
import { useStoreInfo } from "@/hooks/useStoreInfo";
import { isPhone } from "@/utils/validators";

const EMPTY = { alias: "", street: "", zone: "", reference: "", receiver: "", phone: "", coords: null, main: false };
const iconFor = (alias = "") => (/casa|hogar/i.test(alias) ? Home : /obra|taller|oficina|trabajo/i.test(alias) ? Building2 : MapPin);

export default function AddressesPage() {
  useDocumentTitle("Direcciones");
  const { data: rows, loading, reload } = useAsync(addressService.list, []);
  const [editing, setEditing] = useState(null); // null | fila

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

  return (
    <>
      <AccountHeader
        title="Direcciones."
        subtitle="Elige una como principal para que aparezca primero al comprar."
        actions={!editing && rows.length > 0 && <Button variant="outline" onClick={() => setEditing(EMPTY)}><Plus size={18} aria-hidden="true" />Agregar dirección</Button>}
      />

      {rows.length === 0 && !editing && (
        <EmptyState compact icon={MapPin} title="Aún no guardaste direcciones." actions={<Button onClick={() => setEditing(EMPTY)}>Agregar dirección</Button>}>
          Guárdalas para comprar más rápido.
        </EmptyState>
      )}

      {rows.map((a) => (
        <SavedCard
          key={a.id}
          icon={iconFor(a.alias)}
          title={a.alias}
          badge={a.main ? "Principal" : a.zone}
          onEdit={() => setEditing(a)}
          onRemove={() => confirmAction(`¿Eliminar la dirección "${a.alias}"?`) && run(() => addressService.remove(a.id), "Dirección eliminada")}
          onMain={!a.main ? () => run(() => addressService.setMain(a.id), `${a.alias} es ahora tu dirección principal`) : null}
          mainLabel="Usar como principal"
        >
          {a.street}, {a.zone}{a.reference ? ` · Ref.: ${a.reference}` : ""}
          {a.receiver && <><br />Recibe: {a.receiver}{a.phone ? ` · ${a.phone}` : ""}</>}
          <br />{a.coords ? "Ubicación marcada en el mapa" : "Sin ubicación en el mapa: márcala para que el envío se calcule solo"}
        </SavedCard>
      ))}

      {editing && (
        <FormCard>
          <AddressForm
            key={editing.id ?? "new"}
            initial={editing}
            onCancel={() => setEditing(null)}
            onSave={(row) => run(async () => { await addressService.save(row); setEditing(null); }, row.id ? "Dirección actualizada" : "Dirección guardada")}
          />
        </FormCard>
      )}
    </>
  );
}

function AddressForm({ initial, onSave, onCancel }) {
  const store = useStoreInfo();
  const [f, setF] = useState(initial);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [mapOpen, setMapOpen] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!f.alias.trim()) errs.alias = "Ponle un nombre (Casa, Obra…).";
    if (!f.street.trim()) errs.street = "Escribe la calle y el número.";
    if (!f.zone.trim()) errs.zone = "Escribe la zona o el barrio.";
    if (f.phone && !isPhone(f.phone)) errs.phone = "Revisa el celular.";
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setSaving(true);
    await onSave(f);
    setSaving(false);
  };

  return (
    <form onSubmit={submit} noValidate>
      <h2>{initial.id ? `Editar "${initial.alias}"` : "Agregar dirección"}</h2>
      <Hint>Enviamos hasta {store.shippingRadiusKm} km de la sucursal; el costo depende de la distancia ({store.shippingLabel}).</Hint>
      <FormGrid>
        <Field label="Nombre de la dirección" error={errors.alias}>{(p) => <Input {...p} placeholder="Ej. Casa, Obra, Taller" value={f.alias} onChange={set("alias")} />}</Field>
        <Field label="Calle y número" error={errors.street}>{(p) => <Input {...p} autoComplete="street-address" placeholder="Ej. Av. Ayacucho 1234" value={f.street} onChange={set("street")} />}</Field>
        <Field label="Zona o barrio" error={errors.zone}>{(p) => <Input {...p} placeholder="Ej. Cala Cala" value={f.zone} onChange={set("zone")} />}</Field>
        <Field label="Referencias" optional>{(p) => <Input {...p} placeholder="Ej. portón verde, frente al mercado" value={f.reference} onChange={set("reference")} />}</Field>
        <Field label="¿Quién recibe?" optional>{(p) => <Input {...p} autoComplete="name" placeholder="Nombre y apellido" value={f.receiver} onChange={set("receiver")} />}</Field>
        <Field label="Celular de quien recibe" optional error={errors.phone}>{(p) => <Input {...p} type="tel" placeholder="+591 7XXXXXXX" value={f.phone} onChange={set("phone")} />}</Field>
      </FormGrid>
      <MapRow>
        <MapPin size={20} aria-hidden="true" />
        <span>
          {f.coords ? <><b>Ubicación marcada.</b> <DeliveryHint coords={f.coords} /></> : <>Marca la puerta en el mapa: así calculamos el envío sin pedirte la ubicación cada vez.</>}
        </span>
        <LinkButton onClick={() => setMapOpen(true)}>{f.coords ? "Cambiar en el mapa" : "Marcar en el mapa"}</LinkButton>
      </MapRow>
      <MapPickerModal
        open={mapOpen}
        onClose={() => setMapOpen(false)}
        title={f.alias ? `¿Dónde queda "${f.alias}"?` : "¿Dónde queda esta dirección?"}
        initial={f.coords ?? store.coords}
        describe={(c) => <DeliveryHint coords={c} />}
        onConfirm={(coords) => { setF((x) => ({ ...x, coords })); setMapOpen(false); }}
      />
      <CheckRow><input type="checkbox" checked={f.main} onChange={set("main")} />Usar como dirección principal</CheckRow>
      <Buttons>
        <Button type="submit" loading={saving}>Guardar dirección</Button>
        <Button variant="ghost" onClick={onCancel}>Cancelar</Button>
      </Buttons>
    </form>
  );
}

const FormCard = styled(AccountCard)`margin-top: 1.5rem; form { display: flex; flex-direction: column; gap: 1.125rem; }`;
const Hint = styled.p`margin-top: -0.5rem; font-size: 0.875rem; color: ${({ theme }) => theme.colors.textSecondary};`;
const MapRow = styled.div`
  display: flex; flex-wrap: wrap; align-items: center; gap: 0.5rem 0.75rem;
  padding: 0.875rem 1.125rem;
  border-radius: 1rem; background: ${({ theme }) => theme.colors.surfaceAlt};
  font-size: 0.9375rem; line-height: 1.45;
  > svg { flex-shrink: 0; color: ${({ theme }) => theme.colors.primary}; }
  > span { flex: 1 1 14rem; min-width: 0; b { font-weight: 600; } }
`;
const Buttons = styled.div`display: flex; flex-wrap: wrap; gap: 0.75rem;`;
