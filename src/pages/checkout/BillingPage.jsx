import { useState } from "react";
import styled from "styled-components";
import { useNavigate } from "react-router-dom";
import { TriangleAlert } from "lucide-react";
import { Button, TextLink } from "@/components/ui/Button";
import { Input, Select, Field, FormGrid, CheckRow, RadioCard } from "@/components/ui/Form";
import { Notice, Spinner } from "@/components/ui/Feedback";
import { useAsync } from "@/hooks/useAsync";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { billingService } from "@/services/accountService";
import { useAuthStore } from "@/stores/authStore";
import { useCheckoutStore } from "@/stores/checkoutStore";
import { DOC_TYPES, docLabel } from "@/constants/billing";
import { ROUTES } from "@/constants/routes";
import { isEmail, isNitOrCi } from "@/utils/validators";
import { CheckoutShell, Block, Actions } from "./CheckoutShell";

export default function BillingPage() {
  useDocumentTitle("Facturación");
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const ck = useCheckoutStore();
  const { data: profiles, loading } = useAsync(() => (user ? billingService.list() : Promise.resolve([])), [user?.id]);
  const [errors, setErrors] = useState({});

  const choice = ck.billingChoice ?? (profiles?.length ? (profiles.find((p) => p.default) ?? profiles[0]).id : "new");
  const b = { ...ck.billing, email: ck.billing.email || user?.email || "" };
  const set = (changes) => ck.updateIn("billing", { ...b, ...changes });

  const submit = () => {
    if (choice === "new") {
      const e = {};
      if (!isNitOrCi(b.number)) e.number = b.docType === "NIT" ? "Revisa el NIT: solo números." : "Revisa el número del documento.";
      if (!b.name.trim()) e.name = "Escribe el nombre o razón social.";
      if (!isEmail(b.email)) e.email = "Escribe un correo válido: ahí te llega la factura.";
      setErrors(e);
      if (Object.keys(e).length) {
        document.querySelector("[aria-invalid='true']")?.focus();
        return;
      }
    }
    ck.update({ billingChoice: choice, billing: b });
    navigate(ROUTES.checkoutReview);
  };

  return (
    <CheckoutShell title="Facturación." subtitle="Te enviamos la factura electrónica al correo apenas confirmemos tu pago." onSubmit={submit}>
      <Block title="¿A nombre de quién la factura?">
        {loading && <Spinner />}
        <Choices>
          {profiles?.map((p) => (
            <RadioCard key={p.id} name="factura" checked={choice === p.id} onChange={() => ck.update({ billingChoice: p.id })} title={p.alias} text={`${docLabel(p)} · ${p.name}`} />
          ))}
          <RadioCard name="factura" checked={choice === "new"} onChange={() => ck.update({ billingChoice: "new" })} title={profiles?.length ? "Usar otros datos" : "Con mis datos"} text="NIT, CI o pasaporte" />
          <RadioCard name="factura" checked={choice === "none"} onChange={() => ck.update({ billingChoice: "none" })} title="Sin nombre (S/N)" text="La factura sale a nombre de 'S/N'. No podrás usarla como crédito fiscal." />
        </Choices>
      </Block>

      {choice === "new" && (
        <Block title="Datos para la factura">
          <FormGrid>
            <Field label="Tipo de documento">
              {(p) => (
                <Select {...p} value={b.docType} onChange={(e) => set({ docType: e.target.value, complement: e.target.value === "CI" ? b.complement : "" })}>
                  {DOC_TYPES.map((d) => <option key={d.value} value={d.value}>{d.label}</option>)}
                </Select>
              )}
            </Field>
            <DocRow>
              <Field label="Número" error={errors.number}>
                {(p) => <Input {...p} inputMode={b.docType === "PAS" ? "text" : "numeric"} value={b.number} onChange={(e) => set({ number: e.target.value.trim() })} />}
              </Field>
              {b.docType === "CI" && (
                <Field label="Compl." optional hint="Solo CI">
                  {(p) => <Input {...p} maxLength={3} value={b.complement} onChange={(e) => set({ complement: e.target.value.toUpperCase() })} />}
                </Field>
              )}
            </DocRow>
            <Field label={b.docType === "NIT" ? "Razón social" : "Nombre completo"} error={errors.name}>
              {(p) => <Input {...p} autoComplete={b.docType === "NIT" ? "organization" : "name"} value={b.name} onChange={(e) => set({ name: e.target.value })} />}
            </Field>
            <Field label="Correo para la factura" error={errors.email}>
              {(p) => <Input {...p} type="email" autoComplete="email" value={b.email} onChange={(e) => set({ email: e.target.value })} />}
            </Field>
          </FormGrid>
          {user && (
            <CheckRow>
              <input type="checkbox" checked={b.save} onChange={(e) => set({ save: e.target.checked })} />
              Guardar estos datos para mis próximas compras
            </CheckRow>
          )}
          <Notice icon={TriangleAlert} tone="warning">
            Revisa bien el NIT o CI: una vez emitida, la factura no se puede corregir, solo anular y volver a emitir.
          </Notice>
        </Block>
      )}

      <Actions>
        <TextLink to={ROUTES.checkoutDelivery}>‹ Atrás</TextLink>
        <Button type="submit" size="xl">Continuar a revisar</Button>
      </Actions>
    </CheckoutShell>
  );
}

const Choices = styled.div`display: grid; gap: 0.75rem;`;
const DocRow = styled.div`
  display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 0.75rem;
  > div:nth-child(2) { width: 6rem; }
`;
