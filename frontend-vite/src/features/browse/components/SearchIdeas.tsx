import { X } from "lucide-react";

import { useHomeQuery } from "@/core/queries";
import { useSearchesStore } from "@/core/stores/searches";

const CHIP =
  "glass-chip h-9 max-w-full truncate rounded-full px-4 text-gray-200 transition-colors hover:text-white";

/** Before anything is typed: what the viewer searched for lately, and what is hot on the source this week */
export function SearchIdeas({ onPick }: { onPick: (query: string) => void }) {
  const recent = useSearchesStore((s) => s.recent);
  const forget = useSearchesStore((s) => s.forget);
  const clear = useSearchesStore((s) => s.clear);
  const { data: home } = useHomeQuery();
  const hot = (home?.hotTuan?.length ? home.hotTuan : (home?.latest ?? []))
    .slice(0, 8)
    .map((item) => item.title);

  return (
    <div className="space-y-6 text-sm">
      {recent.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-semibold text-gray-400">Tìm gần đây</h2>
            <button
              type="button"
              onClick={clear}
              className="text-gray-400 underline-offset-4 hover:text-white hover:underline"
            >
              Xoá hết
            </button>
          </div>
          <ul className="flex flex-wrap gap-2">
            {recent.map((query) => (
              <li key={query} className="relative max-w-full">
                <button
                  type="button"
                  onClick={() => onPick(query)}
                  className={`${CHIP} pr-9`}
                >
                  {query}
                </button>
                <button
                  type="button"
                  aria-label={`Xoá “${query}”`}
                  onClick={() => forget(query)}
                  className="absolute right-0 top-0 flex h-9 w-9 items-center justify-center rounded-full text-gray-400 hover:text-white"
                >
                  <X aria-hidden className="h-3.5 w-3.5" />
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
      {hot.length > 0 && (
        <section className="space-y-3">
          <h2 className="font-semibold text-gray-400">Đang hot</h2>
          <ul className="flex flex-wrap gap-2">
            {hot.map((title) => (
              <li key={title} className="max-w-full">
                <button
                  type="button"
                  onClick={() => onPick(title)}
                  className={CHIP}
                >
                  {title}
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
