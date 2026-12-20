import { useQueries } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { BellOff } from "lucide-react";

import { detailQuery, useScheduleQuery } from "@/core/queries";
import { nextAiring, untilAir } from "@/core/schedule";
import { useHistoryStore } from "@/core/stores/history";
import { EmptyShelf } from "@/features/library/components/EmptyShelf";
import { LibraryPage } from "@/features/library/components/LibraryPage";
import { NoticesToggle } from "@/features/library/components/NoticesToggle";
import { InfoModal, PosterImg, useUIStore } from "@/features/title";

/** Upcoming titles the viewer asked to hear about, and whether they have an episode by now */
export default function RemindersPage() {
  const reminders = useHistoryStore((s) => s.reminders);
  const toggle = useHistoryStore((s) => s.toggleReminder);
  const open = useUIStore((s) => s.openInfoModal);
  const { data: days = [] } = useScheduleQuery();
  const details = useQueries({
    queries: reminders.map((item) => detailQuery(item.slug)),
  });

  return (
    <LibraryPage poster={reminders[0]?.poster}>
      <div className="max-w-xl">
        <NoticesToggle />
      </div>
      {reminders.length === 0 ? (
        <EmptyShelf
          line="Chưa có lời nhắc nào."
          hint="Mở một anime sắp chiếu rồi bấm hình chuông để được nhắc khi có tập."
        />
      ) : (
        <ul className="grid gap-3 md:grid-cols-2">
          {reminders.map((item, index) => {
            const detail = details[index]?.data?.data;
            const ready = (detail?.episodes.length ?? 0) > 0;
            const left = untilAir(nextAiring(days, item.slug));
            return (
              <li
                key={item.slug}
                className="glass-card flex items-center gap-4 rounded-3xl p-3 pr-4"
              >
                <button
                  type="button"
                  onClick={() => open(item)}
                  className="flex min-w-0 flex-1 items-center gap-4 text-left"
                >
                  <PosterImg
                    thumb
                    art={item}
                    src={item.poster}
                    alt=""
                    loading="lazy"
                    className="h-[92px] w-16 shrink-0 rounded-2xl bg-white/5 object-cover"
                  />
                  <span className="min-w-0">
                    <span className="line-clamp-2 font-semibold leading-snug text-white">
                      {item.title}
                    </span>
                    <span
                      className={`mt-1 block text-sm ${ready ? "font-semibold text-emerald-400" : "text-gray-400"}`}
                    >
                      {ready
                        ? `Đã có ${detail?.episodes.length} tập`
                        : (left ?? "Chưa có tập")}
                    </span>
                  </span>
                </button>
                {ready && (
                  <Link
                    to="/watch"
                    search={{ slug: item.slug }}
                    onClick={() => toggle(item)}
                    className="flex h-10 shrink-0 items-center rounded-full bg-white px-4 text-sm font-semibold text-black transition active:scale-95"
                  >
                    Xem
                  </Link>
                )}
                <button
                  type="button"
                  aria-label={`Thôi nhắc ${item.title}`}
                  title="Thôi nhắc"
                  onClick={() => toggle(item)}
                  className="glass-pill flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-gray-300 hover:text-white"
                >
                  <BellOff aria-hidden className="h-4 w-4" />
                </button>
              </li>
            );
          })}
        </ul>
      )}
      <InfoModal />
    </LibraryPage>
  );
}
