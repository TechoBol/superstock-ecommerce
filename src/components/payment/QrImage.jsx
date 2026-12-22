import { useMemo } from "react";
import styled from "styled-components";

/**
 * Muestra el QR del banco. El backend devuelve la imagen (`image`, data URL o URL);
 * con mocks no hay imagen real, así que se dibuja un patrón de ejemplo a partir del texto.
 */
export function QrImage({ image, payload, size = "15rem" }) {
  if (image) return <Img src={image} alt="QR de pago del banco" style={{ width: size, height: size }} />;
  return <FakeQr payload={payload} size={size} />;
}

function FakeQr({ payload = "", size }) {
  const N = 25;
  const cells = useMemo(() => {
    let h = 2166136261;
    for (const ch of payload) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
    const out = [];
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const finder = (x < 7 && y < 7) || (x >= N - 7 && y < 7) || (x < 7 && y >= N - 7);
        if (finder) continue;
        h = Math.imul(h ^ (x * 31 + y), 16777619);
        if ((h >>> 0) % 2) out.push([x, y]);
      }
    }
    return out;
  }, [payload]);
  const finder = (x, y) => (
    <g key={`${x}-${y}`}>
      <rect x={x} y={y} width="7" height="7" fill="currentColor" />
      <rect x={x + 1} y={y + 1} width="5" height="5" fill="#fff" />
      <rect x={x + 2} y={y + 2} width="3" height="3" fill="currentColor" />
    </g>
  );
  return (
    <svg viewBox={`-2 -2 ${N + 4} ${N + 4}`} width={size} height={size} role="img" aria-label="QR de pago (ejemplo)" shapeRendering="crispEdges">
      <rect x="-2" y="-2" width={N + 4} height={N + 4} fill="#fff" />
      {cells.map(([x, y]) => <rect key={`${x}.${y}`} x={x} y={y} width="1" height="1" fill="currentColor" />)}
      {finder(0, 0)}{finder(N - 7, 0)}{finder(0, N - 7)}
    </svg>
  );
}

const Img = styled.img`display: block; image-rendering: pixelated;`;
