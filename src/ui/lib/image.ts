// Downscale the photo in the browser before upload. The photo is never stored: it lives in memory
// for the duration of one scan only.
//
// DECISION (proposed; tune on real labels): longest side 1600 px, JPEG quality 0.82.
// Reason: ingredient lists are small print, so we keep enough pixels to read them, but a phone photo
// (often 3000 to 4000 px, 3 to 8 MB) becomes roughly 300 to 600 kB, which uploads and reads much faster.
export const MAX_DIMENSION = 1600;
export const JPEG_QUALITY = 0.82;

/** Target size keeping the aspect ratio; never scales up. */
export function targetSize(width: number, height: number, max = MAX_DIMENSION): { width: number; height: number } {
  const longest = Math.max(width, height);
  if (longest <= max) return { width, height };
  const scale = max / longest;
  return { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) };
}

export async function downscaleImage(file: File): Promise<Blob> {
  if (!file.type.startsWith('image/')) throw new Error('not_an_image');
  // imageOrientation applies the camera's EXIF rotation so the text is upright.
  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
  try {
    const { width, height } = targetSize(bitmap.width, bitmap.height);
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('no_canvas');
    ctx.fillStyle = '#ffffff'; // transparent PNGs become white, not black
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(bitmap, 0, 0, width, height);
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', JPEG_QUALITY));
    if (!blob) throw new Error('encode_failed');
    return blob;
  } finally {
    bitmap.close();
  }
}
