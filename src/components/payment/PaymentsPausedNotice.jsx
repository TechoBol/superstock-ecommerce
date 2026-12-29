import { CirclePause } from "lucide-react";
import { Notice } from "@/components/ui/Feedback";
import { useStoreInfo } from "@/hooks/useStoreInfo";

/** Aviso de pagos en línea en pausa (pasarela QR desactivada). */
export function PaymentsPausedNotice({ children }) {
  const store = useStoreInfo();
  return (
    <Notice icon={CirclePause} tone="warning" title="Los pagos en línea están en pausa por unos minutos" role="status">
      {children ?? "Puedes armar tu carrito y pagar cuando se reactiven."}{" "}
      {store.whatsappUrl && (
        <a href={store.whatsappUrl} target="_blank" rel="noreferrer">Escríbenos por WhatsApp</a>
      )}
    </Notice>
  );
}
