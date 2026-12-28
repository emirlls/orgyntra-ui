import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export interface Tokens {
  access: string;
  refresh: string | null;
  /** Milliseconds since 1970. */
  expiresAt: number;
}

interface SessionState {
  tokens: Tokens | null;
  companyId: string | null;
  setTokens: (tokens: Tokens) => void;
  selectCompany: (companyId: string) => void;
  clear: () => void;
}

const StorageKey = 'orgyntra.session';

export const useSession = create<SessionState>()(
  persist(
    (set) => ({
      tokens: null,
      companyId: null,
      setTokens: (tokens) => set({ tokens }),
      selectCompany: (companyId) => set({ companyId }),
      clear: () => set({ tokens: null, companyId: null }),
    }),
    {
      name: StorageKey,
      storage: createJSONStorage(() => localStorage),
      partialize: ({ tokens, companyId }) => ({ tokens, companyId }),
    },
  ),
);

/** Signing in, out or switching in one tab reaches the others. */
export const followOtherTabs = () =>
  window.addEventListener('storage', (event) => {
    if (event.key === StorageKey || event.key === null) void useSession.persist.rehydrate();
  });
