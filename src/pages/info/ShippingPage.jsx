import { useEffect } from "react";
import styled from "styled-components";
import { useLocation } from "react-router-dom";
import { MapPin, Truck, Zap, Store, Plus } from "lucide-react";
import { Main } from "@/components/ui/Layout";
import { Breadcrumbs } from "@/components/ui/Navigation";
import { PageTitle } from "@/components/ui/Typography";
import { Button, TextLink } from "@/components/ui/Button";
import { Picture } from "@/components/ui/Picture";
import { Highlights } from "@/components/info/InfoBits";
import { Article } from "@/components/info/LegalPage";
import { useAsync } from "@/hooks/useAsync";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { getZones } from "@/services/catalogService";
import { useUiStore } from "@/stores/uiStore";
import { QR_TTL_MINUTES } from "@/constants/orders";
import { ROUTES } from "@/constants/routes";
import { STORE } from "@/constants/store";
import { formatBs } from "@/utils/format";

const FAQ = [
  ["¿Puedo elegir el día de entrega?", "Sí. En el checkout eliges el día y la franja de 9:00 a 13:00 o de 14:00 a 18:00."],
  ["¿Qué pasa si no hay nadie en casa?", "El repartidor te llama al llegar y espera 10 minutos. Si no podemos entregar, reprogramamos una vez sin costo."],
  [`¿Envían fuera de los ${STORE.shippingRadiusKm} km?`, "Por ahora no hacemos entregas propias fuera de la zona, pero podemos enviar por encomienda desde la terminal. Escríbenos por WhatsApp para cotizar; el flete lo paga quien recibe."],
  ["¿Pueden instalar la freidora o la bomba?", "La entrega no incluye instalación. Si lo necesitas, te recomendamos técnicos de confianza en tu zona."],
];

export default function ShippingPage() {
  useDocumentTitle("Envíos y zonas");
  const { hash } = useLocation();
  const { data: zones } = useAsync(getZones, []);
  const openZonePicker = useUiStore((s) => s.openZonePicker);
  const covered = zones?.filter((z) => z.covered) ?? [];

  // Enlaces a /envios#pago (desde el pie de página)
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
  }, [hash]);

  return (
    <Main>
      <Breadcrumbs items={[{ label: "Inicio", to: ROUTES.home }, { label: "Envíos y zonas" }]} />
      <Head>
        <div>
          <PageTitle>Envíos y zonas.</PageTitle>
          <p>Te lo llevamos a tu obra, negocio o casa en Cochabamba, o lo retiras gratis en la tienda.</p>
        </div>
        <Button size="lg" onClick={openZonePicker}><MapPin size={18} aria-hidden="true" />Ver si llegamos a mi zona</Button>
      </Head>
      <Highlights
        items={[
          { icon: Truck, title: `Envío a domicilio ${formatBs(STORE.shippingCost)}`, text: `Hasta ${STORE.shippingRadiusKm} km de la tienda, en los ${covered.length || 5} municipios del eje.` },
          { icon: Zap, title: "Llega hoy", text: `Si pagas antes de las ${STORE.cutoffHour}, de lunes a sábado.` },
          { icon: Store, title: "Retiro gratis", text: `Tu pedido listo en tienda en ${STORE.pickupReadyHours} horas.` },
        ]}
      />

      <Columns>
        <Article>
          <section>
            <h2>Costo y plazos por zona.</h2>
            <div className="table">
              <table>
                <thead><tr><th scope="col">Zona</th><th scope="col">Costo</th><th scope="col">Antes de {STORE.cutoffHour}</th><th scope="col">Después de {STORE.cutoffHour}</th></tr></thead>
                <tbody>
                  {covered.map((z) => <tr key={z.id}><td>{z.name}</td><td>{formatBs(STORE.shippingCost)}</td><td>Hoy</td><td>Mañana</td></tr>)}
                  <tr><td>Retiro en tienda</td><td>Gratis</td><td>En {STORE.pickupReadyHours} horas</td><td>Al día siguiente desde las 8:30</td></tr>
                </tbody>
              </table>
            </div>
            <p>Domingos y feriados no hay entregas: los pedidos pagados esos días salen el siguiente día hábil.</p>
          </section>
          <section>
            <h2>Horarios de entrega</h2>
            <ul>
              <li>Lunes a sábado, en dos franjas: 9:00 a 13:00 y 14:00 a 18:00.</li>
              <li>Te avisamos por WhatsApp cuando el pedido sale y cuando el repartidor está cerca.</li>
              <li>Puedes seguir tu pedido desde <TextLink to={ROUTES.accountOrders}>Mis pedidos</TextLink>.</li>
            </ul>
          </section>
          <section>
            <h2>Equipos grandes y pesados</h2>
            <ul>
              <li>Freidoras y planchas industriales, bombas de pozo y aspiradoras industriales viajan en camioneta.</li>
              <li>Coordinamos la hora por WhatsApp y entregamos a nivel de calle.</li>
              <li>Revisa al recibir que el equipo no tenga golpes; si los tiene, puedes rechazarlo.</li>
            </ul>
          </section>
          <section>
            <h2>Retiro en tienda</h2>
            <ul>
              <li>Elige “Retiro en tienda” en el checkout; no pagas envío.</li>
              <li>Te avisamos cuando esté listo, normalmente en {STORE.pickupReadyHours} horas.</li>
              <li>Presenta tu número de pedido y el CI del titular o de la persona autorizada.</li>
              <li>Guardamos tu pedido 7 días.</li>
            </ul>
            <p><TextLink to={ROUTES.contact}>Ver dirección y horarios ›</TextLink></p>
          </section>
          <section id="pago">
            <h2>Pago con QR</h2>
            <ul>
              <li>Al confirmar tu pedido generamos un QR interbancario por el total.</li>
              <li>Escanéalo con la app de tu banco; vale {QR_TTL_MINUTES} minutos y puedes generar otro.</li>
              <li>El pago se confirma al instante y recibes tu factura por correo.</li>
              <li>En tienda también puedes pagar con QR al retirar.</li>
            </ul>
          </section>
          <section>
            <h2>Preguntas frecuentes.</h2>
            <Faq>
              {FAQ.map(([q, a]) => (
                <details key={q}>
                  <summary>{q}<Plus size={18} aria-hidden="true" /></summary>
                  <p>{a}</p>
                </details>
              ))}
            </Faq>
          </section>
        </Article>
        <MapBox>
          <Picture ratio="3 / 4" radius="2xl" label={`Mapa de Cochabamba con el radio de ${STORE.shippingRadiusKm} km alrededor de la tienda`} />
        </MapBox>
      </Columns>
    </Main>
  );
}

const Head = styled.div`
  display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 1.25rem; margin-top: 1.25rem;
  p { max-width: 40rem; margin-top: 0.75rem; font-size: 1.125rem; line-height: 1.55; color: ${({ theme }) => theme.colors.textSecondary}; }
`;
const Columns = styled.div`
  display: grid; grid-template-columns: minmax(0, 1fr) 22rem; gap: 3.5rem; align-items: start; margin-top: 1rem;
  ${({ theme }) => theme.media.tablet} { grid-template-columns: 1fr; }
`;
const MapBox = styled.div`position: sticky; top: 6rem; margin-top: 2.75rem; font-size: 0.9375rem; ${({ theme }) => theme.media.tablet} { position: static; }`;
const Faq = styled.div`
  margin-top: 1rem;
  details { border-bottom: 1px solid ${({ theme }) => theme.colors.border}; }
  summary {
    display: flex; align-items: center; justify-content: space-between; gap: 1rem;
    padding: 1.125rem 0; cursor: pointer; list-style: none;
    font-size: 1.0625rem; font-weight: 600; color: ${({ theme }) => theme.colors.ink};
    &::-webkit-details-marker { display: none; }
    svg { flex-shrink: 0; transition: transform 0.2s; color: ${({ theme }) => theme.colors.primary}; }
  }
  details[open] summary svg { transform: rotate(45deg); }
  details p { margin: 0 0 1.125rem; }
`;
