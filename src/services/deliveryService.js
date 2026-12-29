import { api } from "@/api/client";

/** Enlace del repartidor (sin cuenta): la clave llega como ?t= en el enlace que le manda la sucursal. */
export const getDelivery = (code, t) => api.get(`/store/delivery/${code}`, { params: { t } });
export const confirmDelivery = (code, t, pin) => api.post(`/store/delivery/${code}/confirm`, { t, pin });
