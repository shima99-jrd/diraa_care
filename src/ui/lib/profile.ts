// The user's profile lives ONLY on this device (localStorage). It is never sent to any server.
// Every storage access is wrapped in try/catch: it can throw in private windows or when site data is blocked.
import { z } from 'zod';
import type { Lang } from '../../i18n/safetyStrings';

export const PROFILE_KEY = 'diraa.profile.v1';

const ProfileSchema = z.object({
  version: z.literal(1),
  conditions: z.array(z.string()),
  allergens: z.array(z.string()),
  ui_language: z.enum(['en', 'ar']),
  created_at: z.string(),
});
export type Profile = z.infer<typeof ProfileSchema>;

export function newProfile(ui_language: Lang): Profile {
  return { version: 1, conditions: ['g6pd'], allergens: [], ui_language, created_at: new Date().toISOString() };
}

export function loadProfile(): Profile | null {
  try {
    const raw = window.localStorage.getItem(PROFILE_KEY);
    if (!raw) return null;
    const parsed = ProfileSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

/** Returns false if the profile could not be saved (the app keeps working for this session). */
export function saveProfile(profile: Profile): boolean {
  try {
    window.localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
    return true;
  } catch {
    return false;
  }
}

export function clearProfile(): void {
  try {
    window.localStorage.removeItem(PROFILE_KEY);
  } catch {
    /* nothing to do */
  }
}

export function defaultLanguage(): Lang {
  try {
    return window.navigator.language?.toLowerCase().startsWith('ar') ? 'ar' : 'en';
  } catch {
    return 'en';
  }
}
