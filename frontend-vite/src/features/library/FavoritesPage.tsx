import { useState } from "react";

import {
  type SortBy,
  sortFavorites,
  STATUS_LABEL,
  statusOf,
} from "@/core/library/status";
import { useHomeQuery, useScheduleQuery } from "@/core/queries";
import { nextAiring, untilAir } from "@/core/schedule";
import { useHistoryStore } from "@/core/stores/history";
import type { WatchStatus } from "@/core/types/history";
import { PosterTile } from "@/features/browse";
import { EmptyShelf } from "@/features/library/components/EmptyShelf";
import { LibraryPage } from "@/features/library/components/LibraryPage";
import { InfoModal } from "@/features/title";
import { cn } from "@/shared/lib/utils";

const STATUSES = Object.keys(STATUS_LABEL) as WatchStatus[];
const SORTS: Record<SortBy, string> = {
  added: "Mới lưu",
  title: "Tên A-Z",
  rating: "Điểm cao",
};
const SELECT =
  "h-9 rounded-full border border-white/15 bg-[#1c1c22] px-3 text-sm text-white";

/** /favorites: the saved titles by what the viewer means to do with them */
export default function FavoritesPage() {
  const favorites = useHistoryStore((state) => state.favorites);
  const history = useHistoryStore((state) => state.history);
  const setStatus = useHistoryStore((state) => state.setStatus);
  const [only, setOnly] = useState<WatchStatus | null>(null);
  const [sort, setSort] = useState<SortBy>("added");

  // "Tập mới": a saved title in today's "Mới cập nhật" that was not watched since that list was loaded
  const { data: home, dataUpdatedAt } = useHomeQuery();
  const { data: days = [] } = useScheduleQuery();
  const fresh = new Map(
    (home?.latest ?? [])
      .filter((item) => {
        const seen = history.find((h) => h.slug === item.slug);
        return !seen || seen.updatedAt < dataUpdatedAt;
      })
      .map((item) => [item.slug, item.latestEpisode || item.episode || ""]),
  );
  const badge = (slug: string) => {
    if (fresh.has(slug))
      return fresh.get(slug) ? `Mới: ${fresh.get(slug)}` : "Tập mới";
    return untilAir(nextAiring(days, slug)) ?? undefined;
  };

  const marked = favorites.map((item) => ({
    item,
    status: statusOf(item, history),
  }));
  const shown = sortFavorites(
    marked.filter((f) => !only || f.status === only).map((f) => f.item),
    sort,
  );

  return (
    <LibraryPage poster={favorites[0]?.poster}>
      {favorites.length === 0 ? (
        <EmptyShelf
          line="Danh sách còn trống."
          hint="Nhấn trái tim trên poster để để dành phim xem sau."
        />
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-2">
            {[null, ...STATUSES].map((status) => (
              <button
                key={status ?? "all"}
                type="button"
                aria-pressed={only === status}
                onClick={() => setOnly(status)}
                className={cn(
                  "h-9 rounded-full px-3 text-sm transition-colors",
                  only === status
                    ? "bg-white/20 font-semibold text-white"
                    : "text-gray-400 hover:text-white",
                )}
              >
                {status ? STATUS_LABEL[status] : "Tất cả"}{" "}
                <span className="tabular-nums text-gray-400">
                  {status
                    ? marked.filter((f) => f.status === status).length
                    : marked.length}
                </span>
              </button>
            ))}
            <select
              aria-label="Sắp xếp"
              value={sort}
              onChange={(e) => setSort(e.target.value as SortBy)}
              className={cn(SELECT, "ml-auto")}
            >
              {Object.entries(SORTS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>
          {shown.length === 0 ? (
            <p className="py-12 text-center text-sm text-gray-400">
              Chưa có phim nào trong mục này.
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-3 md:grid-cols-4 md:gap-x-6 lg:grid-cols-5 xl:grid-cols-6">
              {shown.map((fav) => (
                <div key={fav.slug} className="space-y-2">
                  <PosterTile
                    anime={{ ...fav, latestEpisode: badge(fav.slug) }}
                  />
                  <select
                    aria-label={`Trạng thái của ${fav.title}`}
                    value={statusOf(fav, history)}
                    onChange={(e) =>
                      setStatus(fav.slug, e.target.value as WatchStatus)
                    }
                    className={cn(SELECT, "w-full")}
                  >
                    {STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {STATUS_LABEL[status]}
                      </option>
                    ))}
                  </select>
                </div>
              ))}
            </div>
          )}
        </>
      )}
      <InfoModal />
    </LibraryPage>
  );
}
