import type { FavoriteItem, HistoryItem, WatchStatus } from "@/core/types/history";

export const STATUS_LABEL: Record<WatchStatus, string> = {
  watching: "Đang xem",
  planned: "Muốn xem",
  done: "Đã xem",
};

/** The viewer's own mark, else what the history says: something was played, or nothing yet */
export const statusOf = (item: FavoriteItem, history: Pick<HistoryItem, "slug">[]): WatchStatus =>
  item.status ?? (history.some((h) => h.slug === item.slug) ? "watching" : "planned");

export type SortBy = "added" | "title" | "rating";

export function sortFavorites(items: FavoriteItem[], by: SortBy): FavoriteItem[] {
  const list = [...items];
  if (by === "title") return list.sort((a, b) => a.title.localeCompare(b.title, "vi"));
  if (by === "rating") return list.sort((a, b) => Number(b.rating || 0) - Number(a.rating || 0));
  return list.sort((a, b) => b.addedAt - a.addedAt);
}
