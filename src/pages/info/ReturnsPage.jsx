import styled from "styled-components";
import { RefreshCw, ShieldCheck, Truck, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { LegalPage } from "@/components/info/LegalPage";
import { Highlights, NumberedSteps } from "@/components/info/InfoBits";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { useLegalContent } from "@/hooks/useLegalContent";
import { PageLoader } from "@/components/ui/Feedback";
import { RETURNS } from "@/content/returns";
import { ROUTES } from "@/constants/routes";
import { useStoreInfo } from "@/hooks/useStoreInfo";

export default function ReturnsPage() {
  const store = useStoreInfo();
  useDocumentTitle("Devoluciones y garantías");
  const { content, loading } = useLegalContent("returns", RETURNS);
  if (loading) return <PageLoader />;
  return (
    <LegalPage
      title="Devoluciones y garantías."
      content={content}
      before={
        <>
          <Highlights
            items={[
              { icon: RefreshCw, title: "7 días para cambios", text: "Si no es lo que esperabas, cámbialo o pide tu dinero sin usar el producto." },
              { icon: ShieldCheck, title: "Garantía en todo", text: "De 3 meses a 1 año según el producto, contra fallas de fábrica." },
              { icon: Truck, title: "Recogemos sin costo", text: "Si el producto llegó con falla o equivocado, lo recogemos en tu zona." },
            ]}
          />
          <How>
            <h2>Cómo pedir un cambio o garantía.</h2>
            <NumberedSteps
              items={[
                { title: "Avísanos", text: "Desde Mis pedidos o por WhatsApp, con tu número de pedido y una foto o video del problema." },
                { title: "Revisamos tu caso", text: "Te respondemos en 1 día hábil y te decimos si lo traes o lo recogemos." },
                { title: "Revisión técnica", text: "En garantías, el servicio técnico revisa el equipo en un máximo de 7 días hábiles." },
                { title: "Solución", text: "Reparamos, cambiamos el producto o te devolvemos el dinero, según el caso." },
              ]}
            />
            <Ctas>
              <Button to={ROUTES.accountOrders}>Iniciar desde Mis pedidos</Button>
              <Button variant="outline" href={store.whatsappUrl}><MessageCircle size={18} aria-hidden="true" />Escribir por WhatsApp</Button>
            </Ctas>
          </How>
        </>
      }
    />
  );
}

const How = styled.section`
  margin-top: 4rem;
  h2 { font-size: 2rem; font-weight: 700; letter-spacing: -0.035em; }
`;
const Ctas = styled.div`display: flex; flex-wrap: wrap; gap: 0.75rem; margin-top: 1.5rem;`;
