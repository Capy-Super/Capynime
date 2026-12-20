import type { ProgressEntry } from "@/core/player/progress";

/** Past this share of an episode it counts as watched: what is left is the credits */
const WATCHED = 0.85;

export function watchStats(entries: Record<string, ProgressEntry>) {
  let seconds = 0;
  let finished = 0;
  const titles = new Set<string>();
  for (const [key, { t, d }] of Object.entries(entries)) {
    if (d <= 0 || t <= 0) continue;
    seconds += Math.min(t, d);
    if (t / d >= WATCHED) finished++;
    titles.add(key.slice(0, key.lastIndexOf(":")));
  }
  return { hours: seconds / 3600, episodes: Object.keys(entries).length, finished, titles: titles.size };
}
