import { useEffect, useRef, useState } from "react";
import styled from "styled-components";
import { Link, useNavigate } from "react-router-dom";
import { Clock, LocateFixed, MapPin, QrCode, Store, TriangleAlert } from "lucide-react";
import { Button, LinkButton, TextLink } from "@/components/ui/Button";
import { Input, Select, Textarea, Field, FormGrid, CheckRow, RadioCard } from "@/components/ui/Form";
import { Notice, PageLoader } from "@/components/ui/Feedback";
import { useAsync } from "@/hooks/useAsync";
import { useCheckoutTotals } from "@/hooks/useCheckoutTotals";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { useStoreInfo } from "@/hooks/useStoreInfo";
import { addressService, billingService } from "@/services/accountService";
import { createOrder } from "@/services/orderService";
import { signOut } from "@/services/authService";
import { useAuthStore } from "@/stores/authStore";
import { useCartStore } from "@/stores/cartStore";
import { useCheckoutStore } from "@/stores/checkoutStore";
import { useBranchStore } from "@/stores/branchStore";
import { useStoreInfoStore } from "@/stores/storeInfoStore";
import { notify, useUiStore } from "@/stores/uiStore";
import { DOC_TYPES, docLabel, isNoName } from "@/constants/billing";
import { QR_TTL_MINUTES } from "@/constants/orders";
import { ROUTES } from "@/constants/routes";
import { etaPhrase } from "@/utils/slots";
import { useDeliveryEta } from "@/hooks/useDeliveryEta";
import { isPhone, isNitOrCi, isEmail } from "@/utils/validators";
import { formatBs } from "@/utils/format";
import { canUseGps, getPosition } from "@/utils/geo";
import { DeliveryHint, MapPickerModal } from "@/components/map/MapPicker";
import { CheckoutShell, Block } from "./CheckoutShell";

/**
 * Checkout en una sola página: contacto y entrega, factura y pago.
 * Lo que ya está completo (sesión, dirección y factura guardadas) se muestra
 * resumido en una línea con "Cambiar"; así quien vuelve a comprar llega al QR
 * con un solo toque.
 */
export default function CheckoutPage() {
  useDocumentTitle("Finalizar compra");
  const user = useAuthStore((s) => s.user);
  const { data, loading } = useAsync(
    () => (user ? Promise.all([addressService.list(), billingService.list()]) : Promise.resolve([[], []])),
    [user?.id],
  );
  if (loading && !data) return <PageLoader />;
  const [addresses, profiles] = data ?? [[], []];
  return <Checkout addresses={addresses ?? []} profiles={profiles ?? []} />;
}

function Checkout({ addresses, profiles }) {
  const store = useStoreInfo();
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const ck = useCheckoutStore();
  const setDeliveryMethod = useCartStore((s) => s.setDeliveryMethod);
  const clearCart = useCartStore((s) => s.clear);
  const { items, method, zoneCovered, heavy, coupon, totals, branch } = useCheckoutTotals();
  const paymentsPaused = useStoreInfoStore((s) => Boolean(s.settings?.paymentsPaused));

  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [locating, setLocating] = useState(false);
  const [mapOpen, setMapOpen] = useState(false);
  const openBranchPicker = useUiStore((s) => s.openBranchPicker);

  // El carrito se vacía cuando el checkout ya se cerró (al ir al QR). Si se
  // vacía antes, el guard del checkout ve el carrito vacío y vuelve al carrito.
  const placed = useRef(false);
  useEffect(() => () => {
    if (placed.current) {
      clearCart();
      useCheckoutStore.getState().reset();
    }
  }, [clearCart]);

  // ── Contacto: datos de la sesión como punto de partida ──
  const contact = {
    name: ck.contact.name || (user ? `${user.firstName} ${user.lastName}`.trim() : ""),
    phone: ck.contact.phone || user?.phone || "",
    email: user ? user.email : ck.contact.email ?? "",
  };
  const setContact = (changes) => ck.updateIn("contact", { ...contact, ...changes });
  const contactReady = Boolean(contact.name.trim()) && isPhone(contact.phone);
  // Con sesión y datos completos se muestra resumido
  const [editContact, setEditContact] = useState(!(user && contactReady));

  // ── Entrega ──
  // Sin coordenadas de la sucursal (no cargadas en el panel) no se puede calcular el envío
  const branchHasLocation = store.branch?.latitude != null && store.branch?.longitude != null;
  const needsLocation = method === "home" && branchHasLocation && store.distanceKm == null;
  const branchWithoutLocation = method === "home" && !branchHasLocation;
  const addressId = ck.addressId ?? addresses.find((a) => a.main)?.id ?? (addresses.length ? addresses[0].id : "new");
  const usingNew = addressId === "new" || !addresses.length;
  const savedAddress = usingNew ? null : addresses.find((a) => a.id === addressId);
  const [editAddress, setEditAddress] = useState(usingNew);
  // Hora estimada de llegada (la calcula el backend; se confirma al pagar)
  const { eta, loading: etaLoading } = useDeliveryEta(method === "home" && !heavy);

  // Punto de entrega: misma sucursal, solo se recalcula la distancia y el envío.
  // Si es una dirección guardada, el punto se guarda con ella para la próxima vez.
  const applyCoords = async (coords) => {
    useBranchStore.setState({ coords });
    setMapOpen(false);
    if (user && savedAddress && !usingNew) {
      await addressService.save({ ...savedAddress, coords }).catch(() => {});
    }
  };

  const locate = async () => {
    // En una página no segura (http://192.168…) el navegador no da la ubicación
    if (!canUseGps()) {
      setMapOpen(true);
      return;
    }
    setLocating(true);
    try {
      await applyCoords(await getPosition());
    } catch {
      notify("No pudimos ver tu ubicación: márcala en el mapa.");
      setMapOpen(true);
    } finally {
      setLocating(false);
    }
  };

  // La dirección guardada ya trae su punto: se usa ese para calcular el envío
  const savedCoords = method === "home" && !usingNew ? savedAddress?.coords : null;
  useEffect(() => {
    if (savedCoords) useBranchStore.setState({ coords: savedCoords });
    // Solo al elegir otra dirección (no cuando se actualiza la misma)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [savedAddress?.id, method]);

  // ── Factura: siempre con NIT o CI (sin "S/N"); perfiles viejos con 99002 no se ofrecen ──
  const validProfiles = profiles.filter((p) => !isNoName(p));
  const picked = validProfiles.some((p) => p.id === ck.billingChoice) || ck.billingChoice === "new" ? ck.billingChoice : null;
  const billingChoice = picked ?? (validProfiles.length ? (validProfiles.find((p) => p.default) ?? validProfiles[0]).id : "new");
  const savedProfile = billingChoice === "new" ? null : validProfiles.find((p) => p.id === billingChoice);
  const [editBilling, setEditBilling] = useState(billingChoice === "new");
  // Lo que el cliente ya escribió arriba se copia: nombre y correo
  const b = {
    ...ck.billing,
    name: ck.billing.name || contact.name,
    email: ck.billing.email || contact.email || "",
  };
  const setBilling = (changes) => ck.updateIn("billing", { ...b, ...changes });

  const validate = () => {
    const e = {};
    if (!contact.name.trim()) e.name = "Escribe tu nombre.";
    if (!isPhone(contact.phone)) e.phone = "Escribe un celular de 8 dígitos (ej. 71234567).";
    if (!user && !isEmail(contact.email)) e.email = "Escribe tu correo: ahí te llega la factura y el seguimiento.";
    if (method === "home") {
      if (needsLocation) e.location = "Marca en el mapa dónde entregamos para calcular el envío.";
      if (branchWithoutLocation) e.location = `${store.branchName ?? "Esta sucursal"} no hace envíos todavía: elige retiro en tienda o cambia de sucursal.`;
      if (usingNew) {
        if (!ck.newAddress.street.trim()) e.street = "Escribe la calle y el número.";
        if (!ck.newAddress.zone.trim()) e.zone = "Escribe tu zona o barrio.";
      }
    } else {
      if (!ck.pickup.name.trim() && !contact.name.trim()) e.pickupName = "¿Quién recoge?";
      if (ck.pickup.ci && !isNitOrCi(ck.pickup.ci)) e.pickupCi = "Revisa el número de CI.";
    }
    if (billingChoice === "new") {
      if (!isNitOrCi(b.number) || isNoName(b)) e.number = b.docType === "NIT" ? "Revisa el NIT: solo números." : "Revisa el número del documento.";
      if (!b.name.trim()) e.billingName = "Escribe el nombre o razón social.";
      if (!isEmail(b.email)) e.billingEmail = "Escribe un correo válido: ahí te llega la factura.";
    }
    setErrors(e);
    // Si el error está en un bloque resumido, se abre para mostrarlo
    if (e.name || e.phone || e.email) setEditContact(true);
    return Object.keys(e).length === 0;
  };

  const pay = async () => {
    if (paymentsPaused || sending) return;
    if (!validate()) {
      // Siempre se dice qué falta (antes, sin ubicación, el botón no hacía nada visible)
      setError("Revisa los datos marcados en rojo antes de pagar.");
      requestAnimationFrame(() => document.querySelector("[aria-invalid='true']")?.focus());
      return;
    }
    const finalAddressId = usingNew ? "new" : addressId;
    const address =
      finalAddressId === "new" ? { ...ck.newAddress, receiver: contact.name, phone: contact.phone } : savedAddress;
    const billing = billingChoice === "new" ? b : savedProfile;
    ck.update({ contact, addressId: finalAddressId, slot: null, billingChoice, billing: b });

    setSending(true);
    setError("");
    try {
      // Lo que el cliente pidió guardar en su cuenta
      if (user && method === "home" && finalAddressId === "new" && ck.newAddress.save) {
        await addressService.save({ alias: ck.newAddress.alias || "Mi dirección", street: ck.newAddress.street, zone: ck.newAddress.zone, reference: ck.newAddress.reference, receiver: contact.name, phone: contact.phone, coords: store.coords ?? null });
      }
      if (user && billingChoice === "new" && b.save) {
        await billingService.save({ alias: b.docType === "NIT" ? b.name : "Otros datos", ...b });
      }
      // El backend recalcula precios, cupón y envío; expectedTotal avisa si algo cambió
      const order = await createOrder({
        branch: branch?.id ?? null,
        items: items.map(({ slug, name, qty, price, image, imageLabel, variant, heavy: h }) => ({ slug, name, qty, price, image, imageLabel, variant, heavy: h })),
        shipping: totals.shipping,
        discount: totals.discount,
        coupon: coupon?.code ?? null,
        expectedTotal: totals.total,
        contact,
        delivery:
          method === "home"
            ? { method, address, coordinate: heavy, coords: store.coords }
            : { method, pickup: { name: ck.pickup.name || contact.name, ci: ck.pickup.ci } },
        billing: { docType: billing.docType, number: billing.number, complement: billing.complement ?? "", name: billing.name, email: billing.email ?? "" },
      });
      placed.current = true;
      navigate(ROUTES.payment(order.code), { replace: true });
    } catch (err) {
      setError(err.message);
      setSending(false);
    }
  };

  const payLabel = paymentsPaused ? "Pagos en pausa" : `Pagar ${formatBs(totals.total)} con QR`;
  const terms = (
    <Terms>
      Al pagar aceptas los <Link to={ROUTES.terms} target="_blank">términos y condiciones</Link> y la{" "}
      <Link to={ROUTES.returns} target="_blank">política de devoluciones</Link>.
    </Terms>
  );

  return (
    <CheckoutShell
      title="Finalizar compra."
      onSubmit={pay}
      summaryFooter={
        <SummaryPay>
          <Button type="button" size="xl" block loading={sending} disabled={paymentsPaused} onClick={pay}>{payLabel}</Button>
          {terms}
        </SummaryPay>
      }
    >
      {/* ── 1. Contacto ── */}
      <Block
        title="Tus datos"
        aside={user && <span>Con tu sesión iniciada · <LinkButton onClick={() => { signOut(); navigate(ROUTES.login, { state: { from: ROUTES.checkout } }); }}>No soy yo</LinkButton></span>}
      >
        {editContact ? (
          <>
            <FormGrid>
              <Field label="Nombre completo" error={errors.name}>
                {(p) => <Input {...p} autoComplete="name" value={contact.name} onChange={(e) => setContact({ name: e.target.value })} />}
              </Field>
              <Field label="Celular (WhatsApp)" hint="Te escribimos aquí si hay algo con tu pedido." error={errors.phone}>
                {(p) => <Input {...p} type="tel" inputMode="tel" autoComplete="tel" placeholder="71234567" value={contact.phone} onChange={(e) => setContact({ phone: e.target.value })} />}
              </Field>
              {!user && (
                <Field label="Correo" hint="Te enviamos la factura y el enlace para seguir tu pedido." error={errors.email} className="full">
                  {(p) => <Input {...p} type="email" autoComplete="email" placeholder="tucorreo@gmail.com" value={contact.email} onChange={(e) => setContact({ email: e.target.value })} />}
                </Field>
              )}
            </FormGrid>
            {!user && <Small>¿Ya tienes cuenta? <TextLink to={ROUTES.login} state={{ from: ROUTES.checkout }}>Inicia sesión</TextLink> para usar tus direcciones y facturas guardadas.</Small>}
          </>
        ) : (
          <Chosen onChange={() => setEditContact(true)}>
            <b>{contact.name}</b>
            <span>{contact.phone} · {contact.email}</span>
          </Chosen>
        )}
      </Block>

      {/* ── 2. Entrega ── */}
      <Block title="¿Cómo lo recibes?">
        <Choices>
          <RadioCard name="metodo" checked={method === "home"} disabled={!zoneCovered} onChange={() => setDeliveryMethod("home")} title="Envío a domicilio" text={!zoneCovered ? `Estás a ${store.distanceKm} km: enviamos hasta ${store.shippingRadiusKm} km` : store.distanceKm != null ? `Estás a ${store.distanceKm} km de ${store.branchName ?? "la sucursal"}` : `Según la distancia, hasta ${store.shippingRadiusKm} km`} aside={store.shippingLabel} />
          <RadioCard name="metodo" checked={method === "pickup"} onChange={() => setDeliveryMethod("pickup")} title="Retiro en tienda" text={`Listo en ${store.pickupReadyHours} horas`} aside="Gratis" />
        </Choices>

        {method === "home" ? (
          <>
            <SubTitle>Dirección de entrega</SubTitle>
            {branchWithoutLocation ? (
              <Notice icon={TriangleAlert} tone="warning">
                <span aria-invalid={errors.location ? true : undefined} tabIndex={-1}>
                  <b>{store.branchName ?? "Esta sucursal"}</b> todavía no tiene su ubicación cargada, así que no podemos calcular el envío. Elige retiro en tienda o compra desde otra sucursal.
                </span>{" "}
                <LinkButton onClick={openBranchPicker}>Cambiar sucursal</LinkButton>
              </Notice>
            ) : needsLocation ? (
              <Notice icon={LocateFixed} tone="warning">
                <span aria-invalid={errors.location ? true : undefined} tabIndex={-1}>
                  El envío cuesta según la distancia a la sucursal. Marca en el mapa dónde lo entregamos.
                </span>{" "}
                <LinkButton onClick={() => setMapOpen(true)}>Marcar en el mapa</LinkButton>
                {canUseGps() && <> · <LinkButton onClick={locate} disabled={locating}>{locating ? "Ubicando…" : "Usar mi ubicación"}</LinkButton></>}
                {errors.location && <ErrorText role="alert">{errors.location}</ErrorText>}
              </Notice>
            ) : (
              <LocationRow>
                <MapPin size={20} aria-hidden="true" />
                <span>
                  <b>Punto de entrega marcado.</b> <DeliveryHint coords={store.coords} />
                </span>
                <LinkButton onClick={() => setMapOpen(true)}>Cambiar en el mapa</LinkButton>
              </LocationRow>
            )}
            <MapPickerModal
              open={mapOpen}
              onClose={() => setMapOpen(false)}
              title="¿Dónde entregamos tu pedido?"
              initial={store.coords}
              describe={(c) => <DeliveryHint coords={c} />}
              onConfirm={applyCoords}
            />
            {!editAddress && savedAddress ? (
              <Chosen onChange={() => setEditAddress(true)}>
                <b>{savedAddress.alias}</b>
                <span>{savedAddress.street}, {savedAddress.zone}{savedAddress.reference ? ` · ${savedAddress.reference}` : ""}</span>
              </Chosen>
            ) : (
              <>
                {addresses.length > 0 && (
                  <Choices $column>
                    {addresses.map((a) => (
                      <RadioCard key={a.id} name="direccion" checked={addressId === a.id} onChange={() => { ck.update({ addressId: a.id }); setEditAddress(false); }} title={a.alias} text={`${a.street}, ${a.zone}${a.reference ? ` · ${a.reference}` : ""}`} />
                    ))}
                    <RadioCard name="direccion" checked={usingNew} onChange={() => ck.update({ addressId: "new" })} title="Nueva dirección" text="Escribe otra dirección para este pedido" />
                  </Choices>
                )}
                {usingNew && (
                  <Stack>
                    <FormGrid>
                      <Field label="Calle y número" error={errors.street} className="full">
                        {(p) => <Input {...p} autoComplete="street-address" placeholder="Ej. Calle Jordán 456" value={ck.newAddress.street} onChange={(e) => ck.updateIn("newAddress", { street: e.target.value })} />}
                      </Field>
                      <Field label="Zona" error={errors.zone}>
                        {(p) => <Input {...p} placeholder="Ej. Cala Cala" value={ck.newAddress.zone} onChange={(e) => ck.updateIn("newAddress", { zone: e.target.value })} />}
                      </Field>
                      <Field label="Nombre para la dirección" optional>
                        {(p) => <Input {...p} placeholder="Casa, Obra, Oficina…" value={ck.newAddress.alias} onChange={(e) => ck.updateIn("newAddress", { alias: e.target.value })} />}
                      </Field>
                      <Field label="Referencias" optional hint="Color de la puerta, entre qué calles, un lugar conocido…" className="full">
                        {(p) => <Textarea {...p} rows={2} value={ck.newAddress.reference} onChange={(e) => ck.updateIn("newAddress", { reference: e.target.value })} />}
                      </Field>
                    </FormGrid>
                    {user && (
                      <CheckRow>
                        <input type="checkbox" checked={ck.newAddress.save} onChange={(e) => ck.updateIn("newAddress", { save: e.target.checked })} />
                        Guardar esta dirección en mi cuenta
                      </CheckRow>
                    )}
                  </Stack>
                )}
              </>
            )}

            <SubTitle>¿Cuándo te llega?</SubTitle>
            {heavy ? (
              <Notice icon={TriangleAlert} tone="warning">
                Tu pedido tiene equipo pesado. Te escribimos por WhatsApp para coordinar el día y la hora de entrega.
              </Notice>
            ) : (
              <EtaCard aria-live="polite">
                <Clock size={22} aria-hidden="true" />
                <div>
                  {etaLoading ? (
                    <b>Calculando la hora de llegada…</b>
                  ) : eta ? (
                    <b>Te llega {etaPhrase(eta)}</b>
                  ) : (
                    <b>Te confirmamos la hora de llegada por WhatsApp</b>
                  )}
                  <span>Estimado según el horario de {store.branchName ?? "la sucursal"} y los pedidos que tiene en camino. Lo confirmamos al pagar.</span>
                </div>
              </EtaCard>
            )}
          </>
        ) : (
          <>
            <StoreCard>
              <Store size={22} aria-hidden="true" />
              <div>
                <b>Rhinocons · {store.address}</b>
                <span>{store.hours}</span>
              </div>
            </StoreCard>
            <Notice>Te avisamos por WhatsApp cuando esté listo, normalmente en {store.pickupReadyHours} horas. Lo guardamos 7 días.</Notice>
            <FormGrid>
              <Field label="¿Quién recoge?" hint="Si eres tú, déjalo así." error={errors.pickupName}>
                {(p) => <Input {...p} value={ck.pickup.name || contact.name} onChange={(e) => ck.updateIn("pickup", { name: e.target.value })} />}
              </Field>
              <Field label="CI de quien recoge" optional hint="Lo pedimos al entregar." error={errors.pickupCi}>
                {(p) => <Input {...p} inputMode="numeric" value={ck.pickup.ci} onChange={(e) => ck.updateIn("pickup", { ci: e.target.value })} />}
              </Field>
            </FormGrid>
          </>
        )}
      </Block>

      {/* ── 3. Factura ── */}
      <Block title="Factura" aside={<span>Te la enviamos al correo apenas confirmemos tu pago.</span>}>
        {!editBilling && savedProfile ? (
          <Chosen onChange={() => setEditBilling(true)}>
            <b>{savedProfile.name}</b>
            <span>{docLabel(savedProfile)}{savedProfile.email ? ` · Se envía a ${savedProfile.email}` : ""}</span>
          </Chosen>
        ) : (
          <>
            {validProfiles.length > 0 && (
              <Choices $column>
                {validProfiles.map((p) => (
                  <RadioCard key={p.id} name="factura" checked={billingChoice === p.id} onChange={() => { ck.update({ billingChoice: p.id }); setEditBilling(false); }} title={p.alias} text={`${docLabel(p)} · ${p.name}`} />
                ))}
                <RadioCard name="factura" checked={billingChoice === "new"} onChange={() => ck.update({ billingChoice: "new" })} title="Usar otros datos" text="NIT, CI o pasaporte" />
              </Choices>
            )}
            {billingChoice === "new" && (
              <Stack>
                <FormGrid>
                  <Field label="Tipo de documento">
                    {(p) => (
                      <Select {...p} value={b.docType} onChange={(e) => setBilling({ docType: e.target.value, complement: e.target.value === "CI" ? b.complement : "" })}>
                        {DOC_TYPES.map((d) => <option key={d.value} value={d.value}>{d.label}</option>)}
                      </Select>
                    )}
                  </Field>
                  <DocRow>
                    <Field label="Número" error={errors.number}>
                      {(p) => <Input {...p} inputMode={b.docType === "PAS" ? "text" : "numeric"} value={b.number} onChange={(e) => setBilling({ number: e.target.value.trim() })} />}
                    </Field>
                    {b.docType === "CI" && (
                      <Field label="Compl." optional hint="Solo CI">
                        {(p) => <Input {...p} maxLength={3} value={b.complement} onChange={(e) => setBilling({ complement: e.target.value.toUpperCase() })} />}
                      </Field>
                    )}
                  </DocRow>
                  <Field label={b.docType === "NIT" ? "Razón social" : "Nombre completo"} error={errors.billingName}>
                    {(p) => <Input {...p} autoComplete={b.docType === "NIT" ? "organization" : "name"} value={b.name} onChange={(e) => setBilling({ name: e.target.value })} />}
                  </Field>
                  <Field label="Correo para la factura" error={errors.billingEmail}>
                    {(p) => <Input {...p} type="email" autoComplete="email" value={b.email} onChange={(e) => setBilling({ email: e.target.value })} />}
                  </Field>
                </FormGrid>
                {user && (
                  <CheckRow>
                    <input type="checkbox" checked={b.save} onChange={(e) => setBilling({ save: e.target.checked })} />
                    Guardar estos datos para mis próximas compras
                  </CheckRow>
                )}
                <Notice icon={TriangleAlert} tone="warning">
                  Revisa bien el NIT o CI: una vez emitida, la factura no se puede corregir, solo anular y volver a emitir.
                </Notice>
              </Stack>
            )}
          </>
        )}
      </Block>

      {/* ── 4. Pago ── */}
      <Block title="Pago">
        <Pay>
          <QrCode size={28} aria-hidden="true" />
          <div>
            <b>Pago con QR</b>
            <span>Te mostramos el QR por {formatBs(totals.total)} y tienes {QR_TTL_MINUTES} minutos para pagar desde la app de tu banco.</span>
          </div>
        </Pay>
        {error && <ErrorText role="alert">{error}</ErrorText>}
        {/* En computadora el botón está en "Tu pedido"; en tablet y celular, acá abajo */}
        <FormPay>
          <Button type="submit" size="xl" block loading={sending} disabled={paymentsPaused}>{payLabel}</Button>
          {terms}
          <TextLink to={ROUTES.cart}>‹ Volver al carrito</TextLink>
        </FormPay>
      </Block>
    </CheckoutShell>
  );
}

/** Algo ya elegido, resumido en una línea con "Cambiar". */
function Chosen({ children, onChange }) {
  return (
    <ChosenBox>
      <div>{children}</div>
      <LinkButton onClick={onChange}>Cambiar</LinkButton>
    </ChosenBox>
  );
}

const ChosenBox = styled.div`
  display: flex; align-items: center; justify-content: space-between; gap: 1rem;
  padding: 1.125rem 1.25rem;
  border-radius: 1rem;
  border: 1px solid ${({ theme }) => theme.colors.border};
  > div { display: flex; flex-direction: column; gap: 0.25rem; min-width: 0; }
  b { font-size: 0.9375rem; font-weight: 600; }
  span { font-size: 0.875rem; line-height: 1.5; color: ${({ theme }) => theme.colors.textSecondary}; overflow-wrap: anywhere; }
  > button { flex-shrink: 0; font-weight: 600; }
`;
const Small = styled.p`font-size: 0.875rem; color: ${({ theme }) => theme.colors.textSecondary};`;
const SubTitle = styled.h3`margin-top: 0.75rem; font-size: 1.0625rem; font-weight: 600;`;
const Choices = styled.div`
  display: grid; gap: 0.75rem;
  grid-template-columns: ${({ $column }) => ($column ? "1fr" : "repeat(auto-fit, minmax(min(15rem, 100%), 1fr))")};
`;
const Stack = styled.div`display: flex; flex-direction: column; gap: 1rem;`;
const DocRow = styled.div`
  display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 0.75rem;
  > div:nth-child(2) { width: 6rem; }
`;
const EtaCard = styled.div`
  display: flex; gap: 0.875rem; padding: 1.125rem 1.25rem;
  border-radius: 1rem; border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.surfaceAlt};
  svg { flex-shrink: 0; color: ${({ theme }) => theme.colors.primary}; }
  b { display: block; font-size: 1rem; font-weight: 600; }
  span { display: block; margin-top: 0.25rem; font-size: 0.875rem; line-height: 1.45; color: ${({ theme }) => theme.colors.textSecondary}; }
`;
const ErrorText = styled.p`font-size: 0.8125rem; color: ${({ theme }) => theme.colors.danger};`;
const LocationRow = styled.div`
  display: flex; flex-wrap: wrap; align-items: center; gap: 0.5rem 0.75rem;
  padding: 0.875rem 1.125rem;
  border-radius: 1rem; background: ${({ theme }) => theme.colors.surfaceAlt};
  font-size: 0.9375rem; line-height: 1.45;
  > svg { flex-shrink: 0; color: ${({ theme }) => theme.colors.primary}; }
  > span { flex: 1 1 14rem; min-width: 0; b { font-weight: 600; } }
`;
const StoreCard = styled.div`
  display: flex; gap: 0.875rem; padding: 1.125rem 1.25rem;
  border-radius: 1rem; border: 1px solid ${({ theme }) => theme.colors.border};
  svg { flex-shrink: 0; color: ${({ theme }) => theme.colors.primary}; }
  b { display: block; font-size: 0.9375rem; font-weight: 600; }
  span { display: block; margin-top: 0.125rem; font-size: 0.875rem; color: ${({ theme }) => theme.colors.textSecondary}; }
`;
const Pay = styled.div`
  display: flex; gap: 0.875rem;
  padding: 1.125rem 1.25rem;
  border-radius: 1rem; border: 1px solid ${({ theme }) => theme.colors.border};
  > svg { flex-shrink: 0; color: ${({ theme }) => theme.colors.primary}; }
  div { display: flex; flex-direction: column; gap: 0.25rem; }
  b { font-size: 0.9375rem; font-weight: 600; }
  span { font-size: 0.875rem; line-height: 1.5; color: ${({ theme }) => theme.colors.textSecondary}; }
`;
const Terms = styled.p`
  font-size: 0.8125rem; line-height: 1.5; text-align: center;
  color: ${({ theme }) => theme.colors.textSecondary};
  a { color: ${({ theme }) => theme.colors.ink}; text-decoration: underline; text-underline-offset: 2px; }
`;
const SummaryPay = styled.div`
  display: flex; flex-direction: column; gap: 0.75rem;
  margin-top: 1.25rem;
  ${({ theme }) => theme.media.tablet} { display: none; }
`;
const FormPay = styled.div`
  display: none;
  ${({ theme }) => theme.media.tablet} {
    display: flex; flex-direction: column; align-items: stretch; gap: 0.875rem;
    margin-top: 0.5rem;
    > a { align-self: center; }
  }
`;
