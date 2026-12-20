import { type PointerEvent, useEffect, useRef, useState } from "react";

import type { ControlsProps } from "@/features/player/components/control-parts";
import { haptic } from "@/platform/haptics";

export const HOLD_RATE = 2;
const HOLD_MS = 450;
// a finger never rests perfectly still; past this it is a swipe or a scroll
const SLACK_PX = 10;

/**
 * Press and hold the picture: double speed until it is let go, then the speed there was. `held()` tells the click or
 * tap that ends the press that it was one, so it does not pause the video or toggle the controls as well.
 */
export function useHoldSpeed(
  { state, send }: Pick<ControlsProps, "state" | "send">,
  disabled = false,
) {
  const [holding, setHolding] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const from = useRef({ x: 0, y: 0 });
  const used = useRef(false);
  const before = useRef<number | null>(null);
  const live = useRef(state);
  live.current = state;

  const release = () => {
    clearTimeout(timer.current);
    if (before.current === null) return;
    send("rate", before.current);
    before.current = null;
    setHolding(false);
  };
  const releaseRef = useRef(release);
  releaseRef.current = release;
  useEffect(() => () => releaseRef.current(), []);

  return {
    holding,
    held: () => used.current,
    // on the way down: the gestures of the touch player listen to the same element
    holdProps: {
      onPointerDownCapture: (e: PointerEvent) => {
        used.current = false;
        if (
          disabled ||
          e.button !== 0 ||
          live.current.paused ||
          (e.target as Element).closest("button, input, select")
        )
          return;
        from.current = { x: e.clientX, y: e.clientY };
        clearTimeout(timer.current);
        timer.current = setTimeout(() => {
          used.current = true;
          before.current = live.current.rate;
          setHolding(true);
          haptic();
          send("rate", HOLD_RATE);
        }, HOLD_MS);
      },
      onPointerMoveCapture: (e: PointerEvent) => {
        const { x, y } = from.current;
        if (
          before.current === null &&
          Math.hypot(e.clientX - x, e.clientY - y) > SLACK_PX
        )
          clearTimeout(timer.current);
      },
      onPointerUpCapture: release,
      onPointerCancelCapture: release,
      onPointerLeave: release,
      // a long press on a phone would open the browser's menu
      onContextMenu: (e: { preventDefault: () => void }) =>
        used.current && e.preventDefault(),
    },
  };
}
