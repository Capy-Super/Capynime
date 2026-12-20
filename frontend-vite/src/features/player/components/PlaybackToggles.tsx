import { usePlayerStore } from "@/features/player/store";
import { Toggle } from "@/shared/ui/Toggle";

/** Playback choices kept for every episode (store.ts); the speed sheet and the settings page frame them */
export function PlaybackToggles() {
  const autoPlayNext = usePlayerStore((s) => s.autoPlayNext);
  const setAutoPlayNext = usePlayerStore((s) => s.setAutoPlayNext);
  const autoSkip = usePlayerStore((s) => s.autoSkip);
  const setAutoSkip = usePlayerStore((s) => s.setAutoSkip);
  return (
    <>
      <Toggle
        label="Tự phát tập tiếp"
        on={autoPlayNext}
        onChange={setAutoPlayNext}
      />
      <Toggle
        label="Tự bỏ qua OP / tóm tắt"
        on={autoSkip}
        onChange={setAutoSkip}
      />
    </>
  );
}
