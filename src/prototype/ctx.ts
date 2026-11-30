// Shared state of the prototype (the health file, the history, the text being reviewed, and navigation).
import { createContext, useContext } from 'react';
import type { HistoryEntry, Profile } from './store';

/** The ingredients being reviewed before an analysis: from a real reading of the user's photo, a saved TEST sample, or typed. */
export interface Draft {
  kind: 'photo' | 'sample' | 'manual';
  text: string;
  /** The second reading (OCR and samples); null when the service returned only one. */
  verifyText: string | null;
  /** The text as first read: changing it makes the text the user's own input. */
  originalText: string;
  name: string;
  imageUrl: string | null;
  sampleId: string | null;
}

export interface ProtoCtx {
  profile: Profile | null;
  setProfile: (p: Profile | null) => void;
  history: HistoryEntry[];
  setHistory: (h: HistoryEntry[]) => void;
  draft: Draft | null;
  setDraft: (d: Draft | null) => void;
  go: (path: string) => void;
}

/** Photos of this session only (history id -> object URL). Photos are never stored: a reload clears this. */
export const sessionImages = new Map<string, string>();

export const Ctx = createContext<ProtoCtx | null>(null);
export function useProto(): ProtoCtx {
  const x = useContext(Ctx);
  if (!x) throw new Error('useProto must be used inside <Prototype>');
  return x;
}