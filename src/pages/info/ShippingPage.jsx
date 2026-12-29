import { useEffect } from "react";
import styled from "styled-components";
import { useLocation } from "react-router-dom";
import { MapPin, Truck, Zap, Store, Plus } from "lucide-react";
import { Main } from "@/components/ui/Layout";
import { Breadcrumbs } from "@/components/ui/Navigation";
import { PageTitle } from "@/components/ui/Typography";
import { Button, TextLink } from "@/components/ui/Button";
import { Highlights } from "@/components/info/InfoBits";
import { Article } from "@/components/info/LegalPage";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { useUiStore } from "@/stores/uiStore";
import { QR_TTL_MINUTES } from "@/constants/orders";
import { ROUTES } from "@/constants/routes";
import { useStoreInfo } from "@/hooks/useStoreInfo";
import { formatBs } from "@/utils/format";
import { tierRows } from "@/utils/delivery";

const faq = (store) => [
  ["¿Puedo elegir el día de entrega?", "Sí. En el checkout eliges el día y la franja de 9:00 a 13:00 o de 14:00 a 18:00."],
  ["¿Qué pasa si no hay nadie en casa?", "El repartidor te llama al llegar y espera 10 minutos. Si no podemos entregar, reprogramamos una vez sin costo."],
  [`¿Envían fuera de los ${store.shippingRadiusKm} km?`, "Por ahora no hacemos entregas propias fuera de la zona, pero podemos enviar por encomienda desde la terminal. Escríbenos por WhatsApp para cotizar; el flete lo paga quien recibe."],
  ["¿Incluye instalación?", "La entrega no incluye instalación. Escríbenos por WhatsApp si necesitas ayuda."],
];

export default function ShippingPage() {
  const store = useStoreInfo();
  useDocumentTitle("Envíos y zonas");
  const { hash } = useLocation();
  const openBranchPicker = useUiStore((s) => s.openBranchPicker);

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
          <p>Te lo llevamos a tu obra, negocio o casa, o lo retiras gratis en la sucursal.</p>
        </div>
        <Button size="lg" onClick={openBranchPicker}><MapPin size={18} aria-hidden="true" />Ver si llegamos a mi zona</Button>
      </Head>
      <Highlights
        items={[
          { icon: Truck, title: `Envío a domicilio ${store.shippingLabel}`, text: `Según la distancia, hasta ${store.shippingRadiusKm} km de la sucursal.` },
          { icon: Zap, title: "Hora estimada", text: "Te decimos cuándo llega según el horario de la sucursal y los pedidos en camino." },
          { icon: Store, title: "Retiro gratis", text: `Tu pedido listo en tienda en ${store.pickupReadyHours} horas.` },
        ]}
      />

      <Columns>
        <Article>
          <section>
            <h2>Costo del envío.</h2>
            <p>El costo es el mismo en todas las sucursales y depende de la distancia entre tu dirección y la sucursal desde la que compras.</p>
            <div className="table">
              <table>
                <thead><tr><th scope="col">Distancia</th><th scope="col">Costo</th></tr></thead>
                <tbody>
                  {tierRows(store.shippingTiers).map((t) => (
                    <tr key={t.to}><td>{t.from ? `Más de ${t.from} km hasta ${t.to} km` : `Hasta ${t.to} km`}</td><td data-label="Costo">{formatBs(t.cost)}</td></tr>
                  ))}
                  <tr><td>Retiro en tienda</td><td data-label="Costo">Gratis · listo en {store.pickupReadyHours} horas</td></tr>
                </tbody>
              </table>
            </div>
            <p>Entregamos en el horario de atención de la sucursal: lo que se paga con la sucursal cerrada sale apenas abre.</p>
          </section>
          <section>
            <h2>Horarios de entrega</h2>
            <ul>
              <li>Al pagar te decimos la hora aproximada de llegada. La calculamos con el horario de la sucursal y los pedidos que ya tiene en camino.</li>
              <li>Te avisamos por WhatsApp cuando el pedido sale y cuando el repartidor está cerca.</li>
              <li>Puedes seguir tu pedido desde <TextLink to={ROUTES.accountOrders}>Mis pedidos</TextLink>.</li>
            </ul>
          </section>
          <section>
            <h2>Equipos grandes y pesados</h2>
            <ul>
              <li>Los equipos grandes viajan en camioneta.</li>
              <li>Coordinamos la hora por WhatsApp y entregamos a nivel de calle.</li>
              <li>Revisa al recibir que el equipo no tenga golpes; si los tiene, puedes rechazarlo.</li>
            </ul>
          </section>
          <section>
            <h2>Retiro en tienda</h2>
            <ul>
              <li>Elige “Retiro en tienda” en el checkout; no pagas envío.</li>
              <li>Te avisamos cuando esté listo, normalmente en {store.pickupReadyHours} horas.</li>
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
              {faq(store).map(([q, a]) => (
                <details key={q}>
                  <summary>{q}<Plus size={18} aria-hidden="true" /></summary>
                  <p>{a}</p>
                </details>
              ))}
            </Faq>
          </section>
        </Article>
      </Columns>
    </Main>
  );
}

const Head = styled.div`
  display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 1.25rem; margin-top: 1.25rem;
  p { max-width: 40rem; margin-top: 0.75rem; font-size: 1.125rem; line-height: 1.55; color: ${({ theme }) => theme.colors.textSecondary}; }
`;
const Columns = styled.div`
  display: grid; grid-template-columns: minmax(0, 1fr); max-width: 50rem; gap: 3.5rem; align-items: start; margin-top: 1rem;
  ${({ theme }) => theme.media.tablet} { grid-template-columns: minmax(0, 1fr); gap: 2.5rem; }
`;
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
