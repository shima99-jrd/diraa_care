// The showcase "medical file". A LOCAL SIMULATION (owner decision, 30 Nov 2026): it is saved in localStorage on this
// device and nowhere else. No account, no password, no cookie, no network call. Never put real personal data in it.
import { z } from 'zod';
import { ALLERGEN_IDS, type ProfileSelection } from '../engine/profileRules';

export const FILE_KEY = 'diraa.showcase.file.v1';

export const MedicalFileSchema = z.object({
  version: z.literal(1),
  name: z.string().max(40),
  age: z.number().int().min(0).max(4),
  g6pd: z.enum(['deficiency', 'none']),
  allergens: z.array(z.enum(ALLERGEN_IDS)).max(ALLERGEN_IDS.length),
  medicines: z.array(z.string().trim().min(1).max(60)).max(20),
  consent: z.literal(true),
  saved_at: z.string(),
});
export type MedicalFile = z.infer<typeof MedicalFileSchema>;

export const emptyFile = (): Omit<MedicalFile, 'consent' | 'saved_at'> => ({ version: 1, name: '', age: 1, g6pd: 'deficiency', allergens: [], medicines: [] });

export function loadFile(): MedicalFile | null {
  try {
    const raw = window.localStorage.getItem(FILE_KEY);
    if (!raw) return null;
    const parsed = MedicalFileSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

/** false if it could not be saved (private window, blocked storage): the showcase then keeps working for this visit. */
export function saveFile(f: Omit<MedicalFile, 'consent' | 'saved_at'>): MedicalFile | null {
  const full: MedicalFile = { ...f, name: f.name.trim(), consent: true, saved_at: new Date().toISOString() };
  const ok = MedicalFileSchema.safeParse(full);
  if (!ok.success) return null;
  try {
    window.localStorage.setItem(FILE_KEY, JSON.stringify(ok.data));
  } catch {
    /* kept in memory only for this visit */
  }
  return ok.data;
}

export function clearFile(): void {
  try {
    window.localStorage.removeItem(FILE_KEY);
  } catch {
    /* nothing to do */
  }
}

/** The conditions the file selects: ONLY these are checked. */
export function selectionOf(f: Pick<MedicalFile, 'g6pd' | 'allergens'>): ProfileSelection {
  return { conditions: f.g6pd === 'deficiency' ? ['g6pd'] : [], allergens: f.allergens };
}
