// The two things that leave this device in the prototype, and ONLY these: the downscaled photo is sent to
// the server's label-reading endpoint (the real OCR / vision reading service; its key stays on the server) and nothing else. The health file,
// the history and the typed text are never sent. Kept in one object so tests can replace it.
import { downscaleImage } from '../ui/lib/image';
import { readLabelRequest } from '../ui/lib/readLabelClient';

export const ocr = {
  downscale: downscaleImage,
  read: readLabelRequest,
};