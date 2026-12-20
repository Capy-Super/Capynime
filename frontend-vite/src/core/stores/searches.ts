import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

const LIMIT = 8;

interface SearchesState {
  recent: string[];
  remember: (query: string) => void;
  forget: (query: string) => void;
  clear: () => void;
}

const same = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();

/** What the viewer searched for and then used, newest first; only on this device */
export const useSearchesStore = create<SearchesState>()(
  persist(
    (set) => ({
      recent: [],
      remember: (query) => {
        const text = query.trim().slice(0, 80);
        if (text.length < 2) return;
        set(({ recent }) => ({
          recent: [text, ...recent.filter((q) => !same(q, text))].slice(0, LIMIT),
        }));
      },
      forget: (query) => set(({ recent }) => ({ recent: recent.filter((q) => q !== query) })),
      clear: () => set({ recent: [] }),
    }),
    { name: "capynime-searches", storage: createJSONStorage(() => localStorage) },
  ),
);
