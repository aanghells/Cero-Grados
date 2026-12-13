export interface CompressedPhotoResult {
  blob: Blob;
  /** Self-contained `data:` URL (what gets stored in `reviews.photo_url`). */
  dataUrl: string;
  previewUrl: string;
  originalSizeKb: number;
  compressedSizeKb: number;
  width: number;
  height: number;
  mimeType: string;
}

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
]);

const MIN_FILE_BYTES = 8 * 1024; // rejects empty / placeholder files
const MAX_INPUT_BYTES = 25 * 1024 * 1024; // raw camera ceiling
const MIN_DIMENSION_PX = 240;

/** Hard output budget: the photo is stored inline in a PostgreSQL text column. */
export const MAX_OUTPUT_BYTES = 80 * 1024;

// Tried in order until the encoded image fits the budget: largest/best first.
const LONG_EDGE_STEPS = [1080, 900, 720, 600, 480, 400];
const QUALITY_STEPS = [0.8, 0.7, 0.6, 0.5, 0.4];

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () =>
      reject(new Error('No fue posible procesar el archivo de imagen.'));
    el.src = url;
  });
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  type: string,
  quality: number
): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, type, quality));
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('No se pudo leer la imagen.'));
    reader.readAsDataURL(blob);
  });
}

/**
 * Validates a user photo and shrinks it in the browser (Canvas API) to a WebP of at
 * most {@link MAX_OUTPUT_BYTES}, falling back to JPEG on browsers without WebP encoding.
 */
export async function validateAndCompressPhoto(
  file: File
): Promise<CompressedPhotoResult> {
  if (!ALLOWED_MIME_TYPES.has(file.type.toLowerCase())) {
    throw new Error('Formato no permitido. Sube una foto JPG, PNG o WebP.');
  }
  if (file.size < MIN_FILE_BYTES) {
    throw new Error(
      'El archivo es demasiado pequeño (mín. 8 KB). Sube una foto real.'
    );
  }
  if (file.size > MAX_INPUT_BYTES) {
    throw new Error('La imagen supera el límite máximo de 25 MB.');
  }

  const objectUrl = URL.createObjectURL(file);

  try {
    const img = await loadImage(objectUrl);

    if (
      img.naturalWidth < MIN_DIMENSION_PX ||
      img.naturalHeight < MIN_DIMENSION_PX
    ) {
      throw new Error(
        `Resolución insuficiente (${img.naturalWidth}x${img.naturalHeight}px). Mínimo ${MIN_DIMENSION_PX}x${MIN_DIMENSION_PX}px.`
      );
    }

    const longest = Math.max(img.naturalWidth, img.naturalHeight);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Tu navegador no soporta compresión de imágenes.');
    }
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    let best: { blob: Blob; width: number; height: number } | null = null;

    for (const edge of LONG_EDGE_STEPS) {
      const ratio = Math.min(1, edge / longest);
      const width = Math.max(1, Math.round(img.naturalWidth * ratio));
      const height = Math.max(1, Math.round(img.naturalHeight * ratio));
      canvas.width = width;
      canvas.height = height;
      ctx.drawImage(img, 0, 0, width, height);

      for (const quality of QUALITY_STEPS) {
        let blob = await canvasToBlob(canvas, 'image/webp', quality);
        // Safari < 17 cannot encode WebP and silently returns PNG.
        if (!blob || blob.type !== 'image/webp') {
          blob = await canvasToBlob(canvas, 'image/jpeg', quality);
        }
        if (!blob) continue;

        best = { blob, width, height };
        if (blob.size <= MAX_OUTPUT_BYTES) break;
      }

      if (best && best.blob.size <= MAX_OUTPUT_BYTES) break;
    }

    if (!best || best.blob.size > MAX_OUTPUT_BYTES) {
      throw new Error(
        'No logramos reducir la foto a menos de 80 KB. Prueba con otra imagen.'
      );
    }

    return {
      blob: best.blob,
      dataUrl: await blobToDataUrl(best.blob),
      previewUrl: URL.createObjectURL(best.blob),
      originalSizeKb: Math.max(1, Math.round(file.size / 1024)),
      compressedSizeKb: Math.max(1, Math.round(best.blob.size / 1024)),
      width: best.width,
      height: best.height,
      mimeType: best.blob.type,
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
