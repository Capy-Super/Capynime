/** The viewer's own mark on a saved title */
export type WatchStatus = "watching" | "planned" | "done";

export interface HistoryItem {
  slug: string;
  title: string;
  poster: string;
  episodeSlug: string;
  episodeName: string;
  /** key of the watch position in useProgressStore (core/player/progress.ts) */
  episodeId?: string;
  timestamp: number;
  progressPercent?: number;
  genres?: string[];
  updatedAt: number;
}

export interface FavoriteItem {
  slug: string;
  title: string;
  poster: string;
  genres?: string[];
  year?: string | number;
  rating?: string | number;
  /** missing: read from the history (core/library/status.ts) */
  status?: WatchStatus;
  addedAt: number;
}

/** An upcoming title the viewer wants to hear about once it has an episode */
export type ReminderItem = Pick<FavoriteItem, "slug" | "title" | "poster" | "addedAt">;
