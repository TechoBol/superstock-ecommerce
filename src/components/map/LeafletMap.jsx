import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

const TILES = "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png";
const ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a>';

/**
 * Mapa de OpenStreetMap (Leaflet). Se carga aparte, solo al abrir el selector.
 * El punto elegido es siempre el centro del mapa: avisa con onMove({ lat, lng }).
 * ref.flyTo({ lat, lng }) mueve el mapa (p. ej. con "Usar mi ubicación").
 */
const LeafletMap = forwardRef(function LeafletMap({ center, zoom = 16, branches = [], onMove }, ref) {
  const box = useRef(null);
  const map = useRef(null);
  const moved = useRef(onMove);
  moved.current = onMove;

  useEffect(() => {
    const m = L.map(box.current, { center: [center.lat, center.lng], zoom, zoomControl: true, attributionControl: true });
    m.attributionControl.setPrefix(false);
    L.tileLayer(TILES, { maxZoom: 19, attribution: ATTRIBUTION }).addTo(m);
    branches
      .filter((b) => b.latitude != null && b.longitude != null)
      .forEach((b) => {
        L.marker([b.latitude, b.longitude], {
          icon: L.divIcon({ className: "ss-branch-marker", html: "<span></span>", iconSize: [22, 22], iconAnchor: [11, 11] }),
          title: b.name,
          keyboard: false,
        })
          .bindTooltip(b.name, { direction: "top", offset: [0, -10] })
          .addTo(m);
      });
    const emit = () => {
      const c = m.getCenter();
      moved.current?.({ lat: Math.round(c.lat * 1e6) / 1e6, lng: Math.round(c.lng * 1e6) / 1e6 });
    };
    m.on("moveend", emit);
    map.current = m;
    // El contenedor se mide después de abrir la ventana
    const t = setTimeout(() => m.invalidateSize(), 60);
    return () => {
      clearTimeout(t);
      m.remove();
      map.current = null;
    };
    // Solo al montar: luego el mapa lo mueve el cliente
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useImperativeHandle(ref, () => ({
    flyTo: (c, z = 17) => map.current?.flyTo([c.lat, c.lng], z, { duration: 0.8 }),
  }));

  return <div ref={box} style={{ position: "absolute", inset: 0 }} />;
});

export default LeafletMap;
