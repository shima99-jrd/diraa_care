// The prototype's health file and analysis history. A LOCAL SIMULATION (owner decision, 30 Nov 2026): both are kept in
// localStorage on this device and nowhere else. No account, no password, no cookie, no network call. The email is demo data.
import { z } from 'zod';
import { ALLERGEN_IDS, type ProfileSelection } from '../engine/profileRules';

export const PROFILE_KEY = 'diraa.prototype.profile.v1';
export const HISTORY_KEY = 'diraa.prototype.history.v1';
export const MAX_HISTORY = 30;

export const ProfileSchema = z.object({
  version: z.literal(1),
  name: z.string().max(40),
  email: z.string().max(80),
  g6pd: z.boolean(),
  allergy: z.boolean(),
  allergens: z.array(z.enum(ALLERGEN_IDS)).max(ALLERGEN_IDS.length),
  otherAllergy: z.string().max(60),
  none: z.boolean(),
  consent: z.literal(true),
  saved_at: z.string(),
});
export type Profile = z.infer<typeof ProfileSchema>;
export type ProfileDraft = Omit<Profile, 'consent' | 'saved_at'>;

export const emptyDraft = (): ProfileDraft => ({ version: 1, name: '', email: '', g6pd: false, allergy: false, allergens: [], otherAllergy: '', none: false });

/** null when the draft is complete; otherwise the key of the problem. */
export function draftProblem(d: ProfileDraft): 'chooseOne' | 'chooseAllergen' | null {
  if (!d.g6pd && !d.allergy && !d.none) return 'chooseOne';
  if (d.allergy && d.allergens.length === 0 && d.otherAllergy.trim() === '') return 'chooseAllergen';
  return null;
}

export const HistoryEntrySchema = z.object({
  id: z.string().min(1),
  at: z.string(),
  /** photo = read from the user's own photo by the OCR service; sample = saved TEST data; manual = typed. */
  kind: z.enum(['photo', 'sample', 'manual']),
  /** The user changed the text before analysing: it is then the user's own input, not a reading. */
  edited: z.boolean().default(false),
  sampleId: z.string().nullable(),
  name: z.string().max(60),
  text: z.string().max(4000),
  verifyText: z.string().max(4000).nullable(),
  selection: z.object({ conditions: z.array(z.string()), allergens: z.array(z.string()) }),
  otherAllergy: z.string().max(60),
});
export type HistoryEntry = z.infer<typeof HistoryEntrySchema>;

const read = (key: string): unknown => {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};
const write = (key: string, value: unknown): void => {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* kept in memory only for this visit */
  }
};

export function loadProfile(): Profile | null {
  const p = ProfileSchema.safeParse(read(PROFILE_KEY));
  return p.success ? p.data : null;
}
export function saveProfile(d: ProfileDraft): Profile | null {
  const full: Profile = { ...d, name: d.name.trim(), email: d.email.trim(), otherAllergy: d.otherAllergy.trim(), consent: true, saved_at: new Date().toISOString() };
  // "no specific condition" excludes the others; allergens only count while the allergy option is on
  if (full.none) Object.assign(full, { g6pd: false, allergy: false, allergens: [], otherAllergy: '' });
  if (!full.allergy) Object.assign(full, { allergens: [], otherAllergy: '' });
  const ok = ProfileSchema.safeParse(full);
  if (!ok.success) return null;
  write(PROFILE_KEY, ok.data);
  return ok.data;
}
export function clearProfile(): void {
  try {
    window.localStorage.removeItem(PROFILE_KEY);
  } catch {
    /* nothing to do */
  }
}

export function loadHistory(): HistoryEntry[] {
  const raw = read(HISTORY_KEY);
  if (!Array.isArray(raw)) return [];
  return raw.flatMap((e) => {
    const p = HistoryEntrySchema.safeParse(e);
    return p.success ? [p.data] : [];
  });
}
export function addHistory(entry: Omit<HistoryEntry, 'id' | 'at'>, list: HistoryEntry[]): { entry: HistoryEntry; list: HistoryEntry[] } {
  const full: HistoryEntry = { ...entry, id: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`, at: new Date().toISOString() };
  const next = [full, ...list].slice(0, MAX_HISTORY);
  write(HISTORY_KEY, next);
  return { entry: full, list: next };
}
export function clearHistory(): void {
  try {
    window.localStorage.removeItem(HISTORY_KEY);
  } catch {
    /* nothing to do */
  }
}

/** The conditions the file selects: ONLY these are checked. */
export function selectionOf(p: Pick<Profile, 'g6pd' | 'allergy' | 'allergens'>): ProfileSelection {
  return { conditions: p.g6pd ? ['g6pd'] : [], allergens: p.allergy ? p.allergens : [] };
}
