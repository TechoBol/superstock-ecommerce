import { useState } from "react";
import styled from "styled-components";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { QrCode } from "lucide-react";
import { Button, TextLink } from "@/components/ui/Button";
import { CheckRow } from "@/components/ui/Form";
import { PageLoader } from "@/components/ui/Feedback";
import { useAsync } from "@/hooks/useAsync";
import { useCheckoutTotals } from "@/hooks/useCheckoutTotals";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { addressService, billingService } from "@/services/accountService";
import { createOrder } from "@/services/orderService";
import { useAuthStore } from "@/stores/authStore";
import { useCartStore } from "@/stores/cartStore";
import { useCheckoutStore } from "@/stores/checkoutStore";
import { NO_NAME_BILLING, docLabel } from "@/constants/billing";
import { QR_TTL_MINUTES } from "@/constants/orders";
import { ROUTES } from "@/constants/routes";
import { useStoreInfo } from "@/hooks/useStoreInfo";
import { formatBs } from "@/utils/format";
import { slotLabel } from "@/utils/slots";
import { CheckoutShell, Block, Actions } from "./CheckoutShell";

export default function ReviewPage() {
  useDocumentTitle("Revisa y paga");
  const user = useAuthStore((s) => s.user);
  const ck = useCheckoutStore();
  const { data, loading } = useAsync(
    () => (user ? Promise.all([addressService.list(), billingService.list()]) : Promise.resolve([[], []])),
    [user?.id],
  );
  if (loading && !data) return <PageLoader />;
  const [addresses, profiles] = data;

  // Sin datos del paso anterior (p. ej. entró directo por URL): vuelve a empezar
  if (!ck.contact.name) return <Restart to={ROUTES.checkoutDelivery} />;
  if (!ck.billingChoice) return <Restart to={ROUTES.checkoutBilling} />;

  const address = ck.addressId === "new" ? { ...ck.newAddress, receiver: ck.contact.name, phone: ck.contact.phone } : addresses.find((a) => a.id === ck.addressId);
  const billing =
    ck.billingChoice === "none" ? NO_NAME_BILLING : ck.billingChoice === "new" ? ck.billing : profiles.find((p) => p.id === ck.billingChoice);

  return <Review address={address} billing={billing} />;
}

function Restart({ to }) {
  return <Navigate to={to} replace />;
}

function Review({ address, billing }) {
  const store = useStoreInfo();
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const ck = useCheckoutStore();
  const clearCart = useCartStore((s) => s.clear);
  const { items, method, coupon, totals, heavy } = useCheckoutTotals();
  const [accepted, setAccepted] = useState(false);
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  const confirm = async () => {
    if (!accepted) {
      setError("Acepta los términos para continuar.");
      return;
    }
    setSending(true);
    setError("");
    try {
      // Lo que el cliente pidió guardar en su cuenta
      if (user && method === "home" && ck.addressId === "new" && ck.newAddress.save) {
        await addressService.save({ alias: ck.newAddress.alias || "Mi dirección", street: ck.newAddress.street, zone: ck.newAddress.zone, reference: ck.newAddress.reference, receiver: ck.contact.name, phone: ck.contact.phone });
      }
      if (user && ck.billingChoice === "new" && ck.billing.save) {
        await billingService.save({ alias: ck.billing.docType === "NIT" ? ck.billing.name : "Otros datos", ...ck.billing });
      }
      const order = await createOrder({
        items: items.map(({ slug, name, qty, price, image, imageLabel, variant, heavy: h }) => ({ slug, name, qty, price, image, imageLabel, variant, heavy: h })),
        shipping: totals.shipping,
        discount: totals.discount,
        coupon: coupon?.code ?? null,
        contact: ck.contact,
        delivery: method === "home" ? { method, address, slot: heavy ? null : ck.slot, coordinate: heavy } : { method, pickup: { name: ck.pickup.name || ck.contact.name, ci: ck.pickup.ci } },
        billing,
      });
      // Primero salir del checkout: si se vacía el carrito antes, el guard regresa al carrito
      await navigate(ROUTES.payment(order.code), { replace: true });
      clearCart();
      ck.reset();
    } catch (err) {
      setError(err.message);
      setSending(false);
    }
  };

  return (
    <CheckoutShell title="Revisa y paga." onSubmit={confirm}>
      <Block title="Entrega" aside={<TextLink to={ROUTES.checkoutDelivery}>Cambiar</TextLink>}>
        <Summary>
          {method === "home" ? (
            <>
              <b>Envío a domicilio · {totals.shippingPending ? "según la distancia" : formatBs(totals.shipping)}</b>
              <span>{address?.alias ? `${address.alias}: ` : ""}{address?.street}, {address?.zone}{address?.reference ? ` · ${address.reference}` : ""}</span>
              <span>{heavy ? "Coordinamos el día por WhatsApp (equipo pesado)" : slotLabel(ck.slot)}</span>
            </>
          ) : (
            <>
              <b>Retiro en tienda · Gratis</b>
              <span>{store.address} · {store.hours}</span>
              <span>Recoge: {ck.pickup.name || ck.contact.name}</span>
            </>
          )}
          <span>Contacto: {ck.contact.name} · {ck.contact.phone}</span>
        </Summary>
      </Block>

      <Block title="Factura" aside={<TextLink to={ROUTES.checkoutBilling}>Cambiar</TextLink>}>
        <Summary>
          <b>{billing.name}</b>
          <span>{docLabel(billing)}</span>
          {billing.email && <span>Se envía a {billing.email}</span>}
        </Summary>
      </Block>

      <Block title="Pago">
        <Pay>
          <QrCode size={28} aria-hidden="true" />
          <div>
            <b>Pago con QR</b>
            <span>Al confirmar te mostramos el QR por {formatBs(totals.total)}. Tienes {QR_TTL_MINUTES} minutos para pagar desde la app de tu banco.</span>
          </div>
        </Pay>
      </Block>

      <div>
        <CheckRow $top>
          <input type="checkbox" checked={accepted} onChange={(e) => { setAccepted(e.target.checked); setError(""); }} aria-invalid={error && !accepted ? true : undefined} />
          <span>Acepto los <Link to={ROUTES.terms} target="_blank">términos y condiciones</Link> y la <Link to={ROUTES.returns} target="_blank">política de devoluciones</Link>.</span>
        </CheckRow>
        {error && <ErrorText role="alert">{error}</ErrorText>}
      </div>

      <Actions>
        <TextLink to={ROUTES.checkoutBilling}>‹ Atrás</TextLink>
        <Button type="submit" size="xl" loading={sending}>Confirmar y pagar {formatBs(totals.total)}</Button>
      </Actions>
    </CheckoutShell>
  );
}

const Summary = styled.div`
  display: flex; flex-direction: column; gap: 0.25rem;
  padding: 1.125rem 1.25rem;
  border-radius: 1rem; border: 1px solid ${({ theme }) => theme.colors.border};
  b { font-size: 0.9375rem; font-weight: 600; }
  span { font-size: 0.875rem; line-height: 1.5; color: ${({ theme }) => theme.colors.textSecondary}; }
`;
const Pay = styled(Summary)`
  flex-direction: row; gap: 0.875rem;
  > svg { flex-shrink: 0; color: ${({ theme }) => theme.colors.primary}; }
  div { display: flex; flex-direction: column; gap: 0.25rem; }
`;
const ErrorText = styled.p`margin-top: 0.375rem; font-size: 0.8125rem; color: ${({ theme }) => theme.colors.danger};`;
