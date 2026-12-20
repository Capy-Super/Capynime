import { FastForward, Settings2 } from "lucide-react";

import {
  CHIP,
  type ControlsProps,
} from "@/features/player/components/control-parts";

/** The quality chip: "Tự động · 720p" */
export function QualityChip({
  quality,
  onOpen,
}: {
  quality: NonNullable<ControlsProps["quality"]>;
  onOpen: (button: HTMLElement) => void;
}) {
  return (
    <button
      type="button"
      aria-label={`Chất lượng, đang ${quality.label}`}
      onClick={(e) => onOpen(e.currentTarget)}
      className={CHIP}
    >
      <Settings2 aria-hidden className="h-4 w-4" />
      {quality.label}
    </button>
  );
}

/** Shown while the picture is held (hooks/use-hold-speed.ts) */
export function HoldBadge() {
  return (
    <p
      role="status"
      className="cn-pop glass pointer-events-none absolute left-1/2 top-[max(0.75rem,var(--inset-top))] z-20 flex -translate-x-1/2 items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-semibold"
    >
      2x
      <FastForward aria-hidden className="h-4 w-4 fill-current" />
    </p>
  );
}
