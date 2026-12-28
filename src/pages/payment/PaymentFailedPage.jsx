import styled from "styled-components";
import { useParams } from "react-router-dom";
import { CircleX, RotateCw, MessageCircle, Wallet } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Notice, PageLoader } from "@/components/ui/Feedback";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { useOrder } from "@/hooks/useOrder";
import { ROUTES } from "@/constants/routes";
import { useStoreInfo } from "@/hooks/useStoreInfo";
import { formatBs } from "@/utils/format";
import { orderTotal, reservedUntil, isToday } from "@/utils/orders";
import { PaymentShell, Card, Steps, Ctas } from "./PaymentShell";

export default function PaymentFailedPage() {
  const store = useStoreInfo();
  useDocumentTitle("Pago no completado");
  const { code } = useParams();
  const { data: order, loading, error } = useOrder(code);
  if (loading && !order) return <PageLoader />;
  if (error) throw error;

  const until = reservedUntil(order);
  const ref = order.payment?.reference;

  return (
    <PaymentShell order={order} icon={CircleX} tone="danger" title="No pudimos confirmar tu pago." statusLabel="Pago no completado">
      <Card>
        <Text>
          Tu pedido no se perdió: los productos siguen reservados hasta las{" "}
          <b>{until.toLocaleTimeString("es-BO", { hour: "2-digit", minute: "2-digit" })}{isToday(until) ? " de hoy" : ""}</b>. Puede haber pasado por alguno de estos motivos:
        </Text>
        <Steps>
          <li><span><b>El banco rechazó el pago.</b> Revisa tu saldo o el límite diario de pagos QR en la app de tu banco.</span></li>
          <li><span><b>Se pagó un monto distinto.</b> El QR solo acepta el monto exacto: {formatBs(orderTotal(order))}.</span></li>
          <li><span><b>Se cortó la conexión.</b> Si tu app mostró un error al confirmar, el pago no se completó.</span></li>
        </Steps>
        <Ctas>
          <Button size="lg" to={ROUTES.payment(order.code)}><RotateCw size={18} aria-hidden="true" />Intentar de nuevo</Button>
          <Button size="lg" variant="outline" href={`${store.whatsappUrl}?text=${encodeURIComponent(`Hola, tuve un problema pagando el pedido ${order.code}.`)}`}>
            <MessageCircle size={18} aria-hidden="true" />Ayuda por WhatsApp
          </Button>
        </Ctas>
      </Card>
      <Notice icon={Wallet}>
        <b>¿Tu banco te descontó el monto?</b> No pagues otra vez. Escríbenos con el comprobante: verificamos el pago y confirmamos tu pedido, o te devolvemos el dinero.
      </Notice>
      <Ref>Referencia para soporte: {ref ? `${ref} · ` : ""}{order.code} · {new Date().toLocaleString("es-BO", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}</Ref>
    </PaymentShell>
  );
}

const Text = styled.p`
  font-size: 0.9375rem; line-height: 1.6; color: ${({ theme }) => theme.colors.textSecondary};
  b { color: ${({ theme }) => theme.colors.ink}; font-weight: 600; }
`;
const Ref = styled.p`font-size: 0.8125rem; color: ${({ theme }) => theme.colors.textMuted};`;
