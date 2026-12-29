/** Distancia en km entre dos coordenadas (haversine). */
export const distanceKm = (lat1, lng1, lat2, lng2) => {
  const rad = (d) => (d * Math.PI) / 180;
  const a = Math.sin(rad(lat2 - lat1) / 2) ** 2 + Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(rad(lng2 - lng1) / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

/** Ubicación del navegador como promesa → { lat, lng } */
export const getPosition = (timeout = 8000) =>
  new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error("unsupported"));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (p) => resolve({ lat: p.coords.latitude, lng: p.coords.longitude }),
      reject,
      { timeout, maximumAge: 10 * 60_000 },
    );
  });

/**
 * ¿Se puede pedir la ubicación al navegador? Solo en páginas seguras (https o
 * localhost): en http://192.168… el navegador la bloquea sin preguntar.
 */
export const canUseGps = () => typeof window !== "undefined" && window.isSecureContext && "geolocation" in navigator;
