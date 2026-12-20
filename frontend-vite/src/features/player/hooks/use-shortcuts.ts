import { useEffect } from "react";

import {
  type ControlsProps,
  seekBy,
} from "@/features/player/components/control-parts";
import { shortcutFor } from "@/features/player/model/shortcuts";
import { usePlayerStore } from "@/features/player/store";

/** The player's keys (model/shortcuts.ts); ignored while typing in a field */
export function useShortcuts(props: ControlsProps, show: () => void) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (
        e.ctrlKey ||
        e.metaKey ||
        e.altKey ||
        (e.target as Element).closest(
          "input, textarea, select, [contenteditable]",
        )
      )
        return;
      const action = shortcutFor(e.key, props.state);
      if (!action) return;
      if ("send" in action) props.send(action.send, action.value);
      else if ("seekBy" in action) seekBy(props, action.seekBy);
      else if ("rate" in action) props.onRate(action.rate);
      else if (action.call === "fullscreen") props.onToggleFullscreen();
      else if (action.call === "theater") props.onToggleTheater();
      else if (action.call === "next")
        props.hasNextEpisode && props.onNextEpisode?.();
      else if (action.call === "skip") props.onSkip?.();
      else {
        const { showShortcuts, setShowShortcuts } = usePlayerStore.getState();
        setShowShortcuts(!showShortcuts);
      }
      e.preventDefault();
      show();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });
}
