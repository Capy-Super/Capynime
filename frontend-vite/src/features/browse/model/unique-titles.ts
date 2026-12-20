import type { AnimeItem } from "@/core/types/anime";

/** One card per title: pages overlap when the source's list moves between two requests */
export function uniqueTitles(items: AnimeItem[]): AnimeItem[] {
  const seen = new Set<string>();
  return items.filter((item) => {
    const key = item.slug || item.title;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
