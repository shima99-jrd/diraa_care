// Shared state of the prototype (the health file, the history and navigation).
import { createContext, useContext } from 'react';
import type { HistoryEntry, Profile } from './store';

export interface ProtoCtx {
  profile: Profile | null;
  setProfile: (p: Profile | null) => void;
  history: HistoryEntry[];
  setHistory: (h: HistoryEntry[]) => void;
  go: (path: string) => void;
}

export const Ctx = createContext<ProtoCtx | null>(null);
export function useProto(): ProtoCtx {
  const c = useContext(Ctx);
  if (!c) throw new Error('useProto must be used inside <Prototype>');
  return c;
}
