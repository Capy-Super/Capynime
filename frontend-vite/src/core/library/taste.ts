import type { FavoriteItem, HistoryItem } from "@/core/types/history";

type Seen = Pick<FavoriteItem | HistoryItem, "slug" | "genres">;

/** The genres of what the viewer saved and watched, most frequent first; each title counts once */
export function topGenres(favorites: Seen[], history: Seen[]): { name: string; count: number }[] {
  const bySlug = new Map<string, string[]>();
  for (const item of [...history, ...favorites])
    if (item.genres?.length) bySlug.set(item.slug, item.genres);
  const counts = new Map<string, number>();
  for (const genres of bySlug.values())
    for (const name of new Set(genres)) counts.set(name, (counts.get(name) ?? 0) + 1);
  return [...counts]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, "vi"));
}

/** The source's list for the genre the viewer likes best; none until two titles share one (the menu names the lists) */
export function tasteShelf(
  genres: { name: string; count: number }[],
  menu: { items: { label: string; path: string }[] }[],
): { label: string; path: string } | null {
  const lists = menu.flatMap((group) => group.items).filter((item) => item.path.startsWith("/the-loai/"));
  for (const { name, count } of genres) {
    if (count < 2) return null;
    const list = lists.find((item) => item.label.toLowerCase() === name.toLowerCase());
    if (list) return list;
  }
  return null;
}
