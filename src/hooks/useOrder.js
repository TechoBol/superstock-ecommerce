import { useSearchParams } from "react-router-dom";
import { useAsync } from "./useAsync";
import { getOrder, rememberOrderKey } from "@/services/orderService";

/**
 * Carga un pedido por código. Si se entra por el enlace del correo (?k=…),
 * guarda la clave para que el invitado lo siga viendo en este navegador.
 */
export const useOrder = (code) => {
  const [search] = useSearchParams();
  const k = search.get("k");
  return useAsync(() => {
    if (k) rememberOrderKey(code, k);
    return getOrder(code);
  }, [code, k]);
};
