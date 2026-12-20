import { useEffect, useRef } from "react";

import { usePlayerStore } from "@/features/player/store";

/**
 * "Hẹn giờ tắt": pauses the video when the time is up, whatever episode that falls in. "Hết tập" stops the next one
 * from starting by itself (the next-episode card reads `stopAfterEpisode`) and is used up once another one is on.
 */
export function useSleepTimer(pause: () => void, episodeKey: string | undefined) {
  const sleepAt = usePlayerStore((s) => s.sleepAt);
  const stopAfterEpisode = usePlayerStore((s) => s.stopAfterEpisode);
  const setSleep = usePlayerStore((s) => s.setSleep);
  const stop = useRef(pause);
  stop.current = pause;

  useEffect(() => {
    if (sleepAt === null) return;
    const timer = setTimeout(
      () => {
        stop.current();
        setSleep(null);
      },
      Math.max(0, sleepAt - Date.now()),
    );
    return () => clearTimeout(timer);
  }, [sleepAt, setSleep]);

  const previous = useRef(episodeKey);
  useEffect(() => {
    if (previous.current && episodeKey && previous.current !== episodeKey)
      if (usePlayerStore.getState().stopAfterEpisode) setSleep(null);
    if (episodeKey) previous.current = episodeKey;
  }, [episodeKey, setSleep]);

  return { stopAfterEpisode };
}
