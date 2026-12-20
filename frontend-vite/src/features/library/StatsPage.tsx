import { watchStats } from "@/core/library/stats";
import { topGenres } from "@/core/library/taste";
import { MAX_ENTRIES, useProgressStore } from "@/core/player/progress";
import { useHistoryStore } from "@/core/stores/history";
import { EmptyShelf } from "@/features/library/components/EmptyShelf";
import { LibraryPage } from "@/features/library/components/LibraryPage";

/** What the watch positions on this device add up to */
export default function StatsPage() {
  const entries = useProgressStore((s) => s.entries);
  const history = useHistoryStore((s) => s.history);
  const favorites = useHistoryStore((s) => s.favorites);
  const stats = watchStats(entries);
  const genres = topGenres(favorites, history).slice(0, 8);
  const most = genres[0]?.count ?? 1;
  const show = (value: number, digits = 0) =>
    value.toLocaleString("vi-VN", { maximumFractionDigits: digits });
  const tiles = [
    [show(stats.hours, stats.hours < 10 ? 1 : 0), "giờ đã xem"],
    [show(stats.finished), "tập xem trọn"],
    [show(stats.titles), "phim đã mở"],
    [show(favorites.length), "phim đã lưu"],
  ];

  return (
    <LibraryPage poster={history[0]?.poster}>
      {stats.episodes === 0 ? (
        <EmptyShelf
          line="Chưa có gì để thống kê."
          hint="Xem vài tập rồi quay lại đây."
        />
      ) : (
        <>
          <dl className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
            {tiles.map(([value, label]) => (
              <div
                key={label}
                className="glass-card flex flex-col-reverse rounded-3xl p-5"
              >
                <dt className="text-sm text-gray-400">{label}</dt>
                <dd className="font-display text-3xl font-bold text-white">
                  {value}
                </dd>
              </div>
            ))}
          </dl>
          {genres.length > 0 && (
            <section className="glass-card space-y-4 rounded-3xl p-5">
              <h2 className="font-display text-lg font-bold text-white">
                Thể loại xem nhiều
              </h2>
              <ul className="space-y-3">
                {genres.map(({ name, count }) => (
                  <li
                    key={name}
                    className="grid grid-cols-[7.5rem_1fr_auto] items-center gap-3 text-sm"
                  >
                    <span className="truncate text-gray-200">{name}</span>
                    <span
                      aria-hidden
                      className="h-2 overflow-hidden rounded-full bg-white/10"
                    >
                      <span
                        className="block h-full rounded-full bg-primaryRed"
                        style={{ width: `${(count / most) * 100}%` }}
                      />
                    </span>
                    <span className="tabular-nums text-gray-400">
                      {count} phim
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          )}
          <p className="text-sm text-gray-400">
            Tính từ vị trí xem lưu trên máy này
            {stats.episodes >= MAX_ENTRIES &&
              `, chỉ gồm ${MAX_ENTRIES} tập gần nhất`}
            .
          </p>
        </>
      )}
    </LibraryPage>
  );
}
