import { useState } from "react";
import styled from "styled-components";
import { useNavigate } from "react-router-dom";
import { MapPin, Clock, Store, TriangleAlert } from "lucide-react";
import { Button, LinkButton, TextLink } from "@/components/ui/Button";
import { Input, Select, Textarea, Field, FormGrid, CheckRow, RadioCard } from "@/components/ui/Form";
import { Notice, Spinner } from "@/components/ui/Feedback";
import { Picture } from "@/components/ui/Picture";
import { useAsync } from "@/hooks/useAsync";
import { useCheckoutTotals } from "@/hooks/useCheckoutTotals";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { addressService } from "@/services/accountService";
import { getZones } from "@/services/catalogService";
import { useAuthStore } from "@/stores/authStore";
import { useCartStore } from "@/stores/cartStore";
import { useCheckoutStore } from "@/stores/checkoutStore";
import { useZoneStore } from "@/stores/zoneStore";
import { ROUTES } from "@/constants/routes";
import { STORE } from "@/constants/store";
import { deliverySlots, slotLabel } from "@/utils/slots";
import { formatBs } from "@/utils/format";
import { isPhone, isNitOrCi } from "@/utils/validators";
import { CheckoutShell, Block, Actions } from "./CheckoutShell";

export default function DeliveryPage() {
  useDocumentTitle("Entrega");
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const setDeliveryMethod = useCartStore((s) => s.setDeliveryMethod);
  const { method, zoneCovered, heavy } = useCheckoutTotals();
  const zone = useZoneStore((s) => s.zone);
  const setZone = useZoneStore((s) => s.setZone);
  const ck = useCheckoutStore();

  const { data: zones } = useAsync(getZones, []);
  const { data: saved, loading: loadingSaved } = useAsync(() => (user ? addressService.list() : Promise.resolve([])), [user?.id]);

  // Valores iniciales: datos de la sesión y la dirección principal
  const contact = {
    name: ck.contact.name || (user ? `${user.firstName} ${user.lastName}` : ""),
    phone: ck.contact.phone || user?.phone || "",
  };
  const addressId = ck.addressId ?? saved?.find((a) => a.main)?.id ?? (saved?.length ? saved[0].id : "new");
  const usingNew = addressId === "new" || !saved?.length;
  const slots = deliverySlots(2);
  const slot = ck.slot ?? (heavy ? null : slots[0]);
  const [errors, setErrors] = useState({});

  const newZone = zones?.find((z) => z.name === ck.newAddress.zone);
  const selectedZoneName = usingNew ? ck.newAddress.zone || zone?.name : saved?.find((a) => a.id === addressId)?.zone;
  const selectedZone = zones?.find((z) => z.name === selectedZoneName);

  const validate = () => {
    const e = {};
    if (!contact.name.trim()) e.name = "Escribe tu nombre.";
    if (!isPhone(contact.phone)) e.phone = "Escribe un celular de 8 dígitos (ej. 71234567).";
    if (method === "home") {
      if (usingNew) {
        if (!ck.newAddress.street.trim()) e.street = "Escribe la calle y el número.";
        if (!ck.newAddress.zone) e.zone = "Elige tu zona.";
        else if (newZone && !newZone.covered) e.zone = `No llegamos a ${newZone.name}. Elige retiro en tienda.`;
      }
      if (!heavy && !slot) e.slot = "Elige cuándo te lo llevamos.";
    } else {
      if (!ck.pickup.name.trim() && !contact.name.trim()) e.pickupName = "¿Quién recoge?";
      if (ck.pickup.ci && !isNitOrCi(ck.pickup.ci)) e.pickupCi = "Revisa el número de CI.";
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = () => {
    if (!validate()) {
      document.querySelector("[aria-invalid='true']")?.focus();
      return;
    }
    ck.update({ contact, addressId: usingNew ? "new" : addressId, slot: method === "home" && !heavy ? slot : null });
    if (usingNew && selectedZone) setZone(selectedZone);
    navigate(ROUTES.checkoutBilling);
  };

  return (
    <CheckoutShell title="Entrega." onSubmit={submit}>
      <Block
        title="Tus datos"
        aside={user && <span>Con tu sesión iniciada · <LinkButton onClick={() => { logout(); navigate(ROUTES.login, { state: { from: ROUTES.checkoutDelivery } }); }}>No soy yo</LinkButton></span>}
      >
        <FormGrid>
          <Field label="Nombre completo" error={errors.name}>
            {(p) => <Input {...p} autoComplete="name" value={contact.name} onChange={(e) => ck.updateIn("contact", { ...contact, name: e.target.value })} />}
          </Field>
          <Field label="Celular (WhatsApp)" hint="Te escribimos aquí si hay algo con tu pedido." error={errors.phone}>
            {(p) => <Input {...p} type="tel" inputMode="tel" autoComplete="tel" placeholder="71234567" value={contact.phone} onChange={(e) => ck.updateIn("contact", { ...contact, phone: e.target.value })} />}
          </Field>
        </FormGrid>
        {!user && <Small>¿Ya tienes cuenta? <TextLink to={ROUTES.login} state={{ from: ROUTES.checkoutDelivery }}>Inicia sesión</TextLink> para usar tus direcciones guardadas.</Small>}
      </Block>

      <Block title="¿Cómo lo recibes?">
        <Choices>
          <RadioCard name="metodo" checked={method === "home"} disabled={!zoneCovered} onChange={() => setDeliveryMethod("home")} title="Envío a domicilio" text={zoneCovered ? `Hasta ${STORE.shippingRadiusKm} km de la tienda` : `No llegamos a ${zone?.name}`} aside={formatBs(STORE.shippingCost)} />
          <RadioCard name="metodo" checked={method === "pickup"} onChange={() => setDeliveryMethod("pickup")} title="Retiro en tienda" text={`Listo en ${STORE.pickupReadyHours} horas`} aside="Gratis" />
        </Choices>
      </Block>

      {method === "home" ? (
        <>
          <Block title="Dirección de entrega">
            {user && loadingSaved && <Spinner />}
            {saved?.length > 0 && (
              <Choices $column>
                {saved.map((a) => (
                  <RadioCard key={a.id} name="direccion" checked={addressId === a.id} onChange={() => ck.update({ addressId: a.id })} title={a.alias} text={`${a.street}, ${a.zone}${a.reference ? ` · ${a.reference}` : ""}`} />
                ))}
                <RadioCard name="direccion" checked={usingNew} onChange={() => ck.update({ addressId: "new" })} title="Nueva dirección" text="Escribe otra dirección para este pedido" />
              </Choices>
            )}
            {usingNew && (
              <NewAddress>
                <FormGrid>
                  <Field label="Calle y número" error={errors.street} className="full">
                    {(p) => <Input {...p} autoComplete="street-address" placeholder="Ej. Calle Jordán 456" value={ck.newAddress.street} onChange={(e) => ck.updateIn("newAddress", { street: e.target.value })} />}
                  </Field>
                  <Field label="Zona" error={errors.zone}>
                    {(p) => (
                      <Select {...p} value={ck.newAddress.zone} onChange={(e) => ck.updateIn("newAddress", { zone: e.target.value })}>
                        <option value="">Elige tu municipio</option>
                        {zones?.map((z) => <option key={z.id} value={z.name}>{z.name}{z.covered ? "" : " (sin envío)"}</option>)}
                      </Select>
                    )}
                  </Field>
                  <Field label="Nombre para la dirección" optional>
                    {(p) => <Input {...p} placeholder="Casa, Obra, Oficina…" value={ck.newAddress.alias} onChange={(e) => ck.updateIn("newAddress", { alias: e.target.value })} />}
                  </Field>
                  <Field label="Referencias" optional hint="Color de la puerta, entre qué calles, un lugar conocido…" className="full">
                    {(p) => <Textarea {...p} rows={2} value={ck.newAddress.reference} onChange={(e) => ck.updateIn("newAddress", { reference: e.target.value })} />}
                  </Field>
                </FormGrid>
                <MapBox>
                  <Picture ratio="16 / 6" radius="lg" label="Mapa: mueve el pin a tu puerta" />
                  <MapPin size={28} aria-hidden="true" />
                </MapBox>
                {user && (
                  <CheckRow>
                    <input type="checkbox" checked={ck.newAddress.save} onChange={(e) => ck.updateIn("newAddress", { save: e.target.checked })} />
                    Guardar esta dirección en mi cuenta
                  </CheckRow>
                )}
              </NewAddress>
            )}
            {selectedZone?.covered && (
              <Notice tone="success">{selectedZone.name} está dentro de nuestra zona de envío ({selectedZone.km} km de la tienda).</Notice>
            )}
          </Block>

          <Block title="¿Cuándo te lo llevamos?">
            {heavy ? (
              <Notice icon={TriangleAlert} tone="warning">
                Tu pedido tiene equipo pesado. Te escribimos por WhatsApp para coordinar el día y la hora de entrega.
              </Notice>
            ) : (
              <>
                <SlotGrid role="radiogroup" aria-label="Horario de entrega" aria-invalid={errors.slot ? true : undefined}>
                  {slots.map((s) => (
                    <SlotButton key={s.id} type="button" role="radio" aria-checked={slot?.id === s.id} $active={slot?.id === s.id} onClick={() => ck.update({ slot: s })}>
                      <Clock size={18} aria-hidden="true" />
                      {slotLabel(s)}
                    </SlotButton>
                  ))}
                </SlotGrid>
                {errors.slot && <ErrorText role="alert">{errors.slot}</ErrorText>}
              </>
            )}
          </Block>
        </>
      ) : (
        <Block title="Retiro en tienda">
          <StoreCard>
            <Store size={22} aria-hidden="true" />
            <div>
              <b>SuperStock · {STORE.address}</b>
              <span>{STORE.hours}</span>
            </div>
          </StoreCard>
          <Notice>Te avisamos por WhatsApp cuando esté listo, normalmente en {STORE.pickupReadyHours} horas. Lo guardamos 7 días.</Notice>
          <FormGrid>
            <Field label="¿Quién recoge?" hint="Si eres tú, déjalo así." error={errors.pickupName}>
              {(p) => <Input {...p} value={ck.pickup.name || contact.name} onChange={(e) => ck.updateIn("pickup", { name: e.target.value })} />}
            </Field>
            <Field label="CI de quien recoge" optional hint="Lo pedimos al entregar." error={errors.pickupCi}>
              {(p) => <Input {...p} inputMode="numeric" value={ck.pickup.ci} onChange={(e) => ck.updateIn("pickup", { ci: e.target.value })} />}
            </Field>
          </FormGrid>
        </Block>
      )}

      <Actions>
        <TextLink to={ROUTES.cart}>‹ Volver al carrito</TextLink>
        <Button type="submit" size="xl">Continuar a facturación</Button>
      </Actions>
    </CheckoutShell>
  );
}

const Small = styled.p`font-size: 0.875rem; color: ${({ theme }) => theme.colors.textSecondary};`;
const Choices = styled.div`
  display: grid; gap: 0.75rem;
  grid-template-columns: ${({ $column }) => ($column ? "1fr" : "repeat(auto-fit, minmax(15rem, 1fr))")};
`;
const NewAddress = styled.div`display: flex; flex-direction: column; gap: 1rem; margin-top: 0.25rem;`;
const MapBox = styled.div`
  position: relative; font-size: 0.875rem;
  > svg { position: absolute; left: 50%; top: 35%; transform: translate(-50%, -50%); color: ${({ theme }) => theme.colors.primary}; }
`;
const SlotGrid = styled.div`display: grid; grid-template-columns: repeat(auto-fit, minmax(13rem, 1fr)); gap: 0.75rem;`;
const SlotButton = styled.button`
  display: flex; align-items: center; gap: 0.625rem;
  min-height: 3.5rem; padding: 0 1rem;
  border-radius: 1rem;
  border: ${({ $active, theme }) => ($active ? `2px solid ${theme.colors.primary}` : `1px solid ${theme.colors.sage}`)};
  background: ${({ theme }) => theme.colors.white};
  font-size: 0.9375rem; font-weight: 500; text-align: left; text-transform: capitalize;
  svg { flex-shrink: 0; color: ${({ theme }) => theme.colors.primary}; }
`;
const ErrorText = styled.p`font-size: 0.8125rem; color: ${({ theme }) => theme.colors.danger};`;
const StoreCard = styled.div`
  display: flex; gap: 0.875rem; padding: 1.125rem 1.25rem;
  border-radius: 1rem; border: 1px solid ${({ theme }) => theme.colors.border};
  svg { flex-shrink: 0; color: ${({ theme }) => theme.colors.primary}; }
  b { display: block; font-size: 0.9375rem; font-weight: 600; }
  span { display: block; margin-top: 0.125rem; font-size: 0.875rem; color: ${({ theme }) => theme.colors.textSecondary}; }
`;
