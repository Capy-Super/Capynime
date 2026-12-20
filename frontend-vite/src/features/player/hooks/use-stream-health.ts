import { useEffect, useState } from "react";

import type { PlayerState } from "@/features/player/engines/iframe-bridge";

/** No word from the player frame this long after it loaded: the page or its CDN is not answering */
export const SILENT_MS = 15_000;
/** Buffering this long while meant to play: the stream has stalled */
export const STALLED_MS = 25_000;

/** The frame answered but has shown no video this long: it is an error page of the CDN, not the player */
export const NO_VIDEO_MS = 12_000;

export type StreamProblem = "error" | "no-video" | "silent" | "stalled";

/**
 * Whether the embedded player is in trouble. "error": the frame reported the video failed; "no-video": the frame is
 * there but never got a video (both are tried again once, then shown as an error screen, see use-auto-retry.ts). "silent" / "stalled": no bridge yet, or buffering for long — shown as a hint over a player that may
 * still recover by itself (an old extension without the bridge also looks silent, so that is never fatal).
 */
export function useStreamHealth({
  embedUrl,
  attempt,
  ready,
  state,
  error,
  asking,
}: {
  embedUrl: string | undefined;
  /** bumped on every retry of the same URL */
  attempt: number;
  ready: boolean;
  state: PlayerState | null;
  error: string | null;
  /** the player's own "Xem tiếp" box is up: it loads the video only once that is answered */
  asking: boolean;
}): StreamProblem | null {
  const [silent, setSilent] = useState(false);
  const [stalled, setStalled] = useState(false);

  // biome-ignore lint/correctness/useExhaustiveDependencies: restarts for a new stream or a retry
  useEffect(() => {
    setSilent(false);
    if (!embedUrl || ready) return;
    const timer = setTimeout(() => setSilent(true), SILENT_MS);
    return () => clearTimeout(timer);
  }, [embedUrl, attempt, ready]);

  const [empty, setEmpty] = useState(false);
  const hasVideo = state !== null;
  // biome-ignore lint/correctness/useExhaustiveDependencies: restarts for a new stream or a retry
  useEffect(() => {
    setEmpty(false);
    if (!embedUrl || !ready || hasVideo || asking) return;
    const timer = setTimeout(() => setEmpty(true), NO_VIDEO_MS);
    return () => clearTimeout(timer);
  }, [embedUrl, attempt, ready, hasVideo, asking]);

  const buffering = Boolean(state && state.waiting && !state.paused);
  useEffect(() => {
    setStalled(false);
    if (!buffering) return;
    const timer = setTimeout(() => setStalled(true), STALLED_MS);
    return () => clearTimeout(timer);
  }, [buffering]);

  if (error) return "error";
  if (empty && !hasVideo && !asking) return "no-video";
  if (silent && !ready) return "silent";
  if (stalled) return "stalled";
  return null;
}
