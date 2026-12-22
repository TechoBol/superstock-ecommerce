import { useAsync } from "./useAsync";
import { getOrder } from "@/services/orderService";

/** Carga un pedido por código. */
export const useOrder = (code) => useAsync(() => getOrder(code), [code]);
