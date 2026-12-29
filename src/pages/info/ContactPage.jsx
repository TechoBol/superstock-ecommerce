import { useState } from "react";
import styled from "styled-components";
import { Link } from "react-router-dom";
import { MessageCircle, Phone, Mail, MapPin, Info, CircleCheck } from "lucide-react";
import { Main } from "@/components/ui/Layout";
import { Breadcrumbs } from "@/components/ui/Navigation";
import { PageTitle } from "@/components/ui/Typography";
import { Button } from "@/components/ui/Button";
import { Input, Select, Textarea, Field, FormGrid, CheckRow } from "@/components/ui/Form";
import { Notice } from "@/components/ui/Feedback";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { sendContact } from "@/services/catalogService";
import { useAuthStore } from "@/stores/authStore";
import { notify } from "@/stores/uiStore";
import { ROUTES } from "@/constants/routes";
import { useStoreInfo } from "@/hooks/useStoreInfo";
import { isEmail, isPhone } from "@/utils/validators";

const REASONS = ["Consulta sobre un producto", "Estado de mi pedido", "Garantía o cambio", "Factura", "Cotización para empresas", "Otro"];

export default function ContactPage() {
  const store = useStoreInfo();
  useDocumentTitle("Contacto");
  const channels = [
    { icon: MessageCircle, title: "WhatsApp", text: "La forma más rápida. Te respondemos en minutos en horario de atención.", value: store.whatsapp, cta: "Abrir WhatsApp", href: store.whatsappUrl },
    { icon: Phone, title: "Llámanos", text: "Para cotizaciones grandes o si prefieres hablar con alguien.", value: store.phone, cta: "Llamar", href: store.phoneUrl },
    { icon: Mail, title: "Correo", text: "Para facturas, empresas y temas que necesitan adjuntos. Respondemos en 1 día hábil.", value: store.email, cta: "Escribir correo", href: store.email ? `mailto:${store.email}` : null },
  ].filter((c) => c.value);

  return (
    <Main>
      <Breadcrumbs items={[{ label: "Inicio", to: ROUTES.home }, { label: "Contacto" }]} />
      <Title>Estamos para ayudarte.</Title>
      <Intro>Pregúntanos por un producto o por el estado de tu pedido.</Intro>

      <Channels>
        {channels.map(({ icon: Icon, title, text, value, cta, href }) => (
          <div key={title}>
            <Icon size={24} aria-hidden="true" />
            <h2>{title}</h2>
            <p>{text}</p>
            <b>{value}</b>
            <Button variant="outline" size="sm" href={href}>{cta}</Button>
          </div>
        ))}
      </Channels>

      <StoreBox>
        <div>
          <Kicker>Tu sucursal</Kicker>
          <h2>{store.branchName ?? store.name}</h2>
          {store.address && <Address><MapPin size={20} aria-hidden="true" /><span>{store.address}{store.addressArea && <><br />{store.addressArea}</>}</span></Address>}
          {store.addressNote && <Muted>{store.addressNote}</Muted>}
          {store.schedule.length > 0 && (
            <>
              <h3>Horario de atención</h3>
              <Schedule>{store.schedule.map(([d, h]) => <div key={d}><dt>{d}</dt><dd>{h}</dd></div>)}</Schedule>
            </>
          )}
          {store.pickupDesk && <Notice icon={Info}>{store.pickupDesk}</Notice>}
          <Ctas>
            {store.mapsUrl && <Button href={store.mapsUrl}>Cómo llegar</Button>}
            <Button variant="outline" to={ROUTES.shipping}>Envíos y zonas</Button>
          </Ctas>
        </div>
      </StoreBox>

      {store.branches.length > 1 && (
        <Branches aria-label="Todas las sucursales">
          <h2>Todas las sucursales.</h2>
          <div>
            {store.branches.map((b) => (
              <div key={b.id}>
                <b>{b.name}</b>
                <span>{[b.address, b.city].filter(Boolean).join(", ")}</span>
                {b.phone && <a href={b.phoneUrl}>{b.phone}</a>}
                {b.mapsUrl && <a href={b.mapsUrl} target="_blank" rel="noreferrer">Cómo llegar ›</a>}
              </div>
            ))}
          </div>
        </Branches>
      )}

      <FormSection>
        <div>
          <h2>Escríbenos.</h2>
          <Muted>Déjanos tu consulta y te respondemos por WhatsApp o correo en menos de 1 día hábil.</Muted>
          <Business>
            <h3>¿Compras para tu empresa?</h3>
            <p>Cotizamos por volumen, con factura a tu NIT.</p>
            {store.whatsappUrl && <Button variant="light" size="sm" href={`${store.whatsappUrl}?text=${encodeURIComponent("Hola, quiero una cotización para mi empresa.")}`}>Pedir cotización</Button>}
          </Business>
          <Muted>¿Un problema con un producto? Revisa la <Link to={ROUTES.returns}>política de devoluciones y garantías</Link>.</Muted>
        </div>
        <ContactForm />
      </FormSection>
    </Main>
  );
}

function ContactForm() {
  const user = useAuthStore((s) => s.user);
  const blank = { name: user ? `${user.firstName} ${user.lastName}` : "", phone: user?.phone ?? "", email: user?.email ?? "", reason: REASONS[0], order: "", message: "", accept: false };
  const [f, setF] = useState(blank);
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);
  const [ticket, setTicket] = useState(null);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!f.name.trim()) errs.name = "Escribe tu nombre.";
    if (f.phone.trim() && !isPhone(f.phone)) errs.phone = "Revisa el número (8 dígitos, empieza en 6 o 7).";
    else if (!f.phone.trim() && !isEmail(f.email)) errs.phone = "Déjanos un celular o un correo para responderte.";
    if (f.email && !isEmail(f.email)) errs.email = "Revisa el correo.";
    if (f.message.trim().length < 10) errs.message = "Cuéntanos un poco más (mínimo 10 caracteres).";
    if (!f.accept) errs.accept = "Necesitamos tu permiso para responderte.";
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setSending(true);
    try {
      const res = await sendContact(f);
      setTicket(res.ticket);
      setF(blank);
    } catch (err) {
      notify(err.message, "danger");
    } finally {
      setSending(false);
    }
  };

  if (ticket) {
    return (
      <Sent role="status">
        <CircleCheck size={32} aria-hidden="true" />
        <h3>Recibimos tu mensaje.</h3>
        <p>Te respondemos en menos de 1 día hábil. Tu número de consulta es <b>{ticket}</b>.</p>
        <Button variant="outline" onClick={() => setTicket(null)}>Enviar otra consulta</Button>
      </Sent>
    );
  }

  return (
    <Form onSubmit={submit} noValidate>
      <FormGrid>
        <Field label="Nombre y apellido" error={errors.name}>{(p) => <Input {...p} autoComplete="name" value={f.name} onChange={set("name")} />}</Field>
        <Field label="Celular (WhatsApp)" error={errors.phone}>{(p) => <Input {...p} type="tel" autoComplete="tel" placeholder="+591 7XXXXXXX" value={f.phone} onChange={set("phone")} />}</Field>
        <Field label="Correo electrónico" error={errors.email}>{(p) => <Input {...p} type="email" autoComplete="email" placeholder="tu@correo.com" value={f.email} onChange={set("email")} />}</Field>
        <Field label="Motivo">{(p) => <Select {...p} value={f.reason} onChange={set("reason")}>{REASONS.map((r) => <option key={r}>{r}</option>)}</Select>}</Field>
        <Field label="N° de pedido" optional className="full">{(p) => <Input {...p} placeholder="SS-10428" value={f.order} onChange={set("order")} />}</Field>
        <Field label="Mensaje" error={errors.message} className="full">{(p) => <Textarea {...p} rows={5} placeholder="Cuéntanos qué necesitas" value={f.message} onChange={set("message")} />}</Field>
      </FormGrid>
      <div>
        <CheckRow $top>
          <input type="checkbox" checked={f.accept} onChange={set("accept")} aria-invalid={errors.accept ? true : undefined} />
          <span>Acepto que usen mis datos para responder mi consulta, según la <Link to={ROUTES.privacy}>política de privacidad</Link>.</span>
        </CheckRow>
        {errors.accept && <ErrorText role="alert">{errors.accept}</ErrorText>}
      </div>
      <Button type="submit" size="lg" loading={sending}>Enviar mensaje</Button>
    </Form>
  );
}

const Title = styled(PageTitle)`margin-top: 1.25rem;`;
const Intro = styled.p`max-width: 42rem; margin-top: 1rem; font-size: 1.125rem; line-height: 1.55; color: ${({ theme }) => theme.colors.textSecondary};`;
const Channels = styled.div`
  display: grid; grid-template-columns: repeat(auto-fit, minmax(16rem, 1fr)); gap: 1rem; margin-top: 2.5rem;
  > div { display: flex; flex-direction: column; align-items: flex-start; padding: 1.75rem; border-radius: ${({ theme }) => theme.radii.xl}; background: ${({ theme }) => theme.colors.surface}; }
  svg { color: ${({ theme }) => theme.colors.primary}; }
  h2 { margin-top: 0.875rem; font-size: 1.25rem; font-weight: 700; }
  p { flex: 1; margin-top: 0.375rem; font-size: 0.9375rem; line-height: 1.5; color: ${({ theme }) => theme.colors.textSecondary}; }
  b { margin: 0.875rem 0; font-size: 1.0625rem; font-weight: 600; overflow-wrap: anywhere; }
`;
const StoreBox = styled.section`
  display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 3rem; align-items: center;
  margin-top: 4.5rem; font-size: 0.9375rem;
  h2 { margin-top: 0.5rem; font-size: 2rem; font-weight: 700; letter-spacing: -0.035em; }
  h3 { margin: 1.5rem 0 0.5rem; font-size: 1rem; font-weight: 600; }
  ${({ theme }) => theme.media.tablet} { grid-template-columns: 1fr; gap: 2rem; }
`;
const Kicker = styled.p`font-size: 0.8125rem; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; color: ${({ theme }) => theme.colors.primary};`;
const Address = styled.p`
  display: flex; gap: 0.625rem; margin-top: 1rem; font-size: 1rem; line-height: 1.5;
  svg { flex-shrink: 0; margin-top: 0.125rem; color: ${({ theme }) => theme.colors.primary}; }
`;
const Muted = styled.p`margin-top: 0.5rem; font-size: 0.9375rem; line-height: 1.55; color: ${({ theme }) => theme.colors.textSecondary}; a { font-weight: 600; }`;
const Schedule = styled.dl`
  margin: 0 0 1.25rem;
  div { display: flex; justify-content: space-between; gap: 1rem; padding: 0.5rem 0; border-bottom: 1px solid ${({ theme }) => theme.colors.borderSoft}; font-size: 0.9375rem; }
  dt { color: ${({ theme }) => theme.colors.textSecondary}; }
  dd { margin: 0; font-weight: 500; }
`;
const Ctas = styled.div`display: flex; flex-wrap: wrap; gap: 0.75rem; margin-top: 1.25rem;`;
const FormSection = styled.section`
  display: grid; grid-template-columns: minmax(0, 0.8fr) minmax(0, 1.2fr); gap: 3.5rem; align-items: start; margin-top: 5rem;
  h2 { font-size: 2.25rem; font-weight: 700; letter-spacing: -0.04em; }
  ${({ theme }) => theme.media.tablet} { grid-template-columns: 1fr; gap: 2rem; }
`;
const Business = styled.div`
  margin: 1.5rem 0; padding: 1.5rem; border-radius: ${({ theme }) => theme.radii.xl};
  background: ${({ theme }) => theme.colors.ink}; color: ${({ theme }) => theme.colors.onDark};
  h3 { font-size: 1.125rem; font-weight: 700; color: ${({ theme }) => theme.colors.white}; }
  p { margin: 0.375rem 0 1rem; font-size: 0.9375rem; line-height: 1.5; }
`;
const Form = styled.form`
  display: flex; flex-direction: column; gap: 1.25rem; align-items: flex-start;
  padding: 2rem; border-radius: ${({ theme }) => theme.radii["2xl"]}; border: 1px solid ${({ theme }) => theme.colors.border};
  > div:first-child { width: 100%; }
  ${({ theme }) => theme.media.mobile} { padding: 1.25rem; }
`;
const ErrorText = styled.p`margin-top: 0.25rem; font-size: 0.8125rem; color: ${({ theme }) => theme.colors.danger};`;
const Sent = styled.div`
  display: flex; flex-direction: column; align-items: flex-start; gap: 0.75rem;
  padding: 2rem; border-radius: ${({ theme }) => theme.radii["2xl"]}; background: ${({ theme }) => theme.colors.surface};
  svg { color: ${({ theme }) => theme.colors.primary}; }
  h3 { font-size: 1.5rem; font-weight: 700; }
  p { font-size: 0.9375rem; color: ${({ theme }) => theme.colors.textSecondary}; b { color: ${({ theme }) => theme.colors.ink}; } }
`;
const Branches = styled.section`
  margin-top: 3rem;
  h2 { font-size: 1.5rem; font-weight: 700; letter-spacing: -0.02em; margin-bottom: 1rem; }
  > div { display: grid; grid-template-columns: repeat(auto-fill, minmax(15rem, 1fr)); gap: 1rem; }
  > div > div {
    display: flex; flex-direction: column; gap: 0.25rem;
    padding: 1.25rem; border-radius: ${({ theme }) => theme.radii.xl};
    border: 1px solid ${({ theme }) => theme.colors.border};
    font-size: 0.9375rem;
  }
  span { color: ${({ theme }) => theme.colors.textSecondary}; }
  a { font-weight: 600; }
`;
