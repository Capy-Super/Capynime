import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

interface SettingsState {
  /** Smaller pictures, no trailers that play by themselves, video at 480p unless the viewer picks more */
  dataSaver: boolean;
  setDataSaver: (on: boolean) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist((set) => ({ dataSaver: false, setDataSaver: (dataSaver) => set({ dataSaver }) }), {
    name: "capynime-settings",
    storage: createJSONStorage(() => localStorage),
  }),
);
