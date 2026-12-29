/**
 * Recorta la imagen al centro en un cuadrado y la achica (por defecto 320 px).
 * Al redibujarla en un canvas se pierden los metadatos del archivo (ubicación
 * GPS, cámara…). Devuelve un Blob WebP (o JPEG si el navegador no hace WebP).
 */
export async function squareImage(file, size = 320) {
  const img = await loadImage(file);
  const side = Math.min(img.width, img.height);
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, size, size);
  img.close?.();

  const toBlob = (type) => new Promise((resolve) => canvas.toBlob(resolve, type, 0.86));
  const webp = await toBlob("image/webp");
  if (webp?.type === "image/webp") return webp;
  return toBlob("image/jpeg");
}

async function loadImage(file) {
  // createImageBitmap respeta la orientación de las fotos del celular
  if (typeof createImageBitmap === "function") {
    try {
      return await createImageBitmap(file, { imageOrientation: "from-image" });
    } catch {
      /* formato no soportado por createImageBitmap: se intenta con <img> */
    }
  }
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    return img;
  } finally {
    URL.revokeObjectURL(url);
  }
}
