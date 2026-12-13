export interface CompressedPhotoResult {
  blob: Blob;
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

const MIN_FILE_BYTES = 8 * 1024; // 8 KB minimum reasonable size to reject empty/1x1 placeholders
const MAX_FILE_BYTES = 25 * 1024 * 1024; // 25 MB raw camera max
const MIN_DIMENSION_PX = 240;
const MAX_TARGET_DIMENSION_PX = 1440; // Optimal high-clarity resolution for AWS S3 4:5 cards

/**
 * Validates and compresses user-uploaded granizado photos directly in the browser
 * via HTML5 Canvas API before uploading to AWS S3 (`aws-amplify/storage`).
 */
export async function validateAndCompressPhoto(
  file: File
): Promise<CompressedPhotoResult> {
  if (!ALLOWED_MIME_TYPES.has(file.type.toLowerCase())) {
    throw new Error(
      'Formato no permitido. Sube únicamente fotografías reales en JPG, PNG o WebP.'
    );
  }

  if (file.size < MIN_FILE_BYTES) {
    throw new Error(
      'El archivo es demasiado pequeño (mín. 8 KB). Asegúrate de subir una fotografía real.'
    );
  }

  if (file.size > MAX_FILE_BYTES) {
    throw new Error('La imagen supera el límite máximo de 25 MB.');
  }

  const objectUrl = URL.createObjectURL(file);

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () =>
        reject(new Error('No fue posible procesar el archivo de imagen.'));
      el.src = objectUrl;
    });

    if (
      img.naturalWidth < MIN_DIMENSION_PX ||
      img.naturalHeight < MIN_DIMENSION_PX
    ) {
      throw new Error(
        `Resolución insuficiente (${img.naturalWidth}x${img.naturalHeight}px). La foto debe tener al menos ${MIN_DIMENSION_PX}x${MIN_DIMENSION_PX}px.`
      );
    }

    // Compute proportional target dimensions
    let targetW = img.naturalWidth;
    let targetH = img.naturalHeight;
    const longestEdge = Math.max(targetW, targetH);

    if (longestEdge > MAX_TARGET_DIMENSION_PX) {
      const ratio = MAX_TARGET_DIMENSION_PX / longestEdge;
      targetW = Math.round(targetW * ratio);
      targetH = Math.round(targetH * ratio);
    }

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Tu navegador no soporta compresión Canvas 2D.');
    }

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, targetW, targetH);

    // Export as WebP (with automatic JPEG fallback on older Safari builds)
    const outputMime = 'image/webp';
    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (result) => {
          if (result) {
            resolve(result);
            return;
          }
          canvas.toBlob(
            (fallback) => {
              if (fallback) resolve(fallback);
              else reject(new Error('Error al comprimir la fotografía.'));
            },
            'image/jpeg',
            0.84
          );
        },
        outputMime,
        0.82
      );
    });

    const previewUrl = URL.createObjectURL(blob);

    return {
      blob,
      previewUrl,
      originalSizeKb: Math.max(1, Math.round(file.size / 1024)),
      compressedSizeKb: Math.max(1, Math.round(blob.size / 1024)),
      width: targetW,
      height: targetH,
      mimeType: blob.type || outputMime,
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
