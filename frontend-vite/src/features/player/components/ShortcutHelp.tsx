import { X } from "lucide-react";

import { SHORTCUT_HELP } from "@/features/player/model/shortcuts";
import { usePlayerStore } from "@/features/player/store";

/** The "?" table over the player */
export function ShortcutHelp() {
  const open = usePlayerStore((s) => s.showShortcuts);
  const setOpen = usePlayerStore((s) => s.setShowShortcuts);
  if (!open) return null;
  return (
    <div
      role="dialog"
      aria-label="Phím tắt"
      className="cn-pop glass-sheet absolute left-1/2 top-1/2 z-30 max-h-[calc(100%-1rem)] w-[min(560px,calc(100%-1rem))] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-2xl p-5 text-white"
    >
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-sm font-bold">Phím tắt</h3>
        <button
          type="button"
          aria-label="Đóng"
          onClick={() => setOpen(false)}
          className="glass-button flex h-8 w-8 items-center justify-center rounded-full"
        >
          <X aria-hidden className="h-4 w-4" />
        </button>
      </div>
      <dl className="grid grid-cols-2 gap-x-8 gap-y-2 text-sm">
        {SHORTCUT_HELP.map(([keys, what]) => (
          <div key={keys} className="flex items-center justify-between gap-3">
            <dt className="text-white/75">{what}</dt>
            <dd className="whitespace-nowrap rounded-md bg-white/15 px-2 py-0.5 font-semibold">
              {keys}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
