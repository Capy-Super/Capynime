import { Minus, Plus } from "lucide-react";

import { Sheet } from "@/features/player/components/PlayerSheets";
import {
  MAX_RATE,
  MIN_RATE,
  toRate,
} from "@/features/player/model/shortcuts";
import { usePlayerStore } from "@/features/player/store";
import { cn } from "@/shared/lib/utils";

const RATES = [0.75, 1, 1.25, 1.5, 2];
const STEP = 0.05;
const ROUND =
  "glass-button flex h-9 w-9 shrink-0 items-center justify-center rounded-full disabled:opacity-40";
const SLEEP = [10, 15, 20, 30, 45, 60];

/** "Hẹn giờ tắt": a native select, so a phone shows its own picker */
function SleepTimer() {
  const sleepMinutes = usePlayerStore((s) => s.sleepMinutes);
  const stopAfterEpisode = usePlayerStore((s) => s.stopAfterEpisode);
  const setSleep = usePlayerStore((s) => s.setSleep);
  return (
    <label className="flex h-11 items-center justify-between gap-3 text-sm text-white">
      Hẹn giờ tắt
      <select
        value={stopAfterEpisode ? "episode" : String(sleepMinutes ?? "")}
        onChange={(e) => {
          const { value } = e.target;
          setSleep(
            value === "episode" ? "episode" : value ? Number(value) : null,
          );
        }}
        className="h-8 rounded-full border border-white/15 bg-[#26262e] px-2 text-sm text-white"
      >
        <option value="">Tắt</option>
        {SLEEP.map((minutes) => (
          <option key={minutes} value={minutes}>
            {minutes} phút
          </option>
        ))}
        <option value="episode">Hết tập này</option>
      </select>
    </label>
  );
}

/** Playback speed in steps of 0.05, the usual ones one tap away, and the sleep timer */
export function SpeedSheet({
  rate,
  onSelect,
  onClose,
  anchorX,
  footer,
}: {
  rate: number;
  onSelect: (rate: number) => void;
  onClose: () => void;
  anchorX?: number;
  /** under the speeds, e.g. the playback switches */
  footer?: React.ReactNode;
}) {
  const pick = (next: number) => onSelect(toRate(next));
  return (
    <Sheet
      title="Tốc độ phát"
      onClose={onClose}
      anchorX={anchorX}
      width="min(320px,70%)"
    >
      {() => (
        <div className="overflow-y-auto pb-[max(0.25rem,var(--inset-bottom))]">
          <div className="space-y-3 px-4 pb-3 pt-1">
            <p className="text-center text-lg font-bold tabular-nums">
              {rate.toLocaleString("vi-VN", { minimumFractionDigits: 2 })}x
            </p>
            <div className="flex items-center gap-3">
              <button
                type="button"
                aria-label="Chậm hơn"
                disabled={rate <= MIN_RATE}
                onClick={() => pick(rate - STEP)}
                className={ROUND}
              >
                <Minus aria-hidden className="h-4 w-4" />
              </button>
              <input
                type="range"
                aria-label="Tốc độ"
                min={MIN_RATE}
                max={MAX_RATE}
                step={STEP}
                value={rate}
                onChange={(e) => pick(Number(e.target.value))}
                className="h-9 min-w-0 flex-1 accent-primaryRed"
              />
              <button
                type="button"
                aria-label="Nhanh hơn"
                disabled={rate >= MAX_RATE}
                onClick={() => pick(rate + STEP)}
                className={ROUND}
              >
                <Plus aria-hidden className="h-4 w-4" />
              </button>
            </div>
            <div className="grid grid-cols-5 gap-1.5">
              {RATES.map((value) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={value === rate}
                  onClick={() => pick(value)}
                  className={cn(
                    "h-9 rounded-xl text-sm font-semibold transition active:scale-95",
                    value === rate
                      ? "bg-white text-black"
                      : "glass-button text-white",
                  )}
                >
                  {value.toLocaleString("vi-VN")}
                </button>
              ))}
            </div>
          </div>
          <div className="border-t border-white/10 px-4 pt-1">
            <SleepTimer />
            {footer}
          </div>
        </div>
      )}
    </Sheet>
  );
}
