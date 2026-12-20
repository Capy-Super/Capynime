import { useNavigate } from "@tanstack/react-router";
import { Dices, SlidersHorizontal } from "lucide-react";
import { useState } from "react";

import { animeApi } from "@/core/anime-api";
import { useFiltersQuery } from "@/core/queries";
import {
  type FilterOptions,
  filterPath,
  type ListFilter,
  NO_FILTER,
  parseFilterPath,
} from "@/core/source/filter";
import { useUIStore } from "@/features/title";
import { cn } from "@/shared/lib/utils";

const GROUPS: [keyof FilterOptions, string][] = [
  ["sort", "Sắp xếp"],
  ["type", "Loại"],
  ["season", "Mùa"],
  ["year", "Năm"],
  ["genres", "Thể loại"],
];
const BUTTON =
  "glass-pill inline-flex h-9 shrink-0 items-center gap-2 rounded-full px-4 text-sm font-semibold text-gray-200 transition-colors hover:text-white disabled:opacity-60";
// what "Xem gì hôm nay" draws from when no list is picked: finished shows, ready to be watched whole
const ANYTHING = "/danh-sach/list-tron-bo/";

/** Explore: the source's filters, and a title picked at random from the list on screen */
export function FilterPanel({ path }: { path: string }) {
  const navigate = useNavigate();
  const openTitle = useUIStore((s) => s.openInfoModal);
  const filter = parseFilterPath(path);
  const [open, setOpen] = useState(filter !== null);
  const { data: options, isError } = useFiltersQuery(open);
  const [drawing, setDrawing] = useState<"no" | "busy" | "failed">("no");

  const current = filter ?? NO_FILTER;
  const go = (next: ListFilter) =>
    void navigate({
      to: "/explore",
      search: { path: filterPath(next) },
      replace: filter !== null,
      resetScroll: false,
    });
  const pick = (group: keyof FilterOptions, value: string) => {
    if (group === "genres")
      return go({
        ...current,
        genres: current.genres.includes(value)
          ? current.genres.filter((genre) => genre !== value)
          : [...current.genres, value],
      });
    go({ ...current, [group]: current[group] === value ? undefined : value });
  };
  const draw = async () => {
    setDrawing("busy");
    const anime = await animeApi.random(path || ANYTHING).catch(() => undefined);
    setDrawing(anime ? "no" : "failed");
    if (anime) openTitle(anime);
  };
  const groups = GROUPS.filter(([key]) => options?.[key].length);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
          className={cn(BUTTON, filter && "!text-white ring-1 ring-white/60")}
        >
          <SlidersHorizontal aria-hidden className="h-4 w-4" />
          Bộ lọc
        </button>
        <button
          type="button"
          onClick={() => void draw()}
          disabled={drawing === "busy"}
          className={BUTTON}
        >
          <Dices
            aria-hidden
            className={cn("h-4 w-4", drawing === "busy" && "animate-spin")}
          />
          Xem gì hôm nay?
        </button>
        {filter && (
          <button
            type="button"
            onClick={() => void navigate({ to: "/explore", search: {} })}
            className="h-9 px-2 text-sm text-gray-400 underline-offset-4 hover:text-white hover:underline"
          >
            Xoá lọc
          </button>
        )}
        {drawing === "failed" && (
          <span role="alert" className="text-sm text-gray-400">
            Chưa chọn được, thử lại nhé.
          </span>
        )}
      </div>
      {open && (
        <div className="glass-card space-y-4 rounded-3xl p-4 md:p-5">
          {groups.length === 0 ? (
            <p role="status" className="text-sm text-gray-400">
              {isError || options
                ? "Nguồn chưa trả về bộ lọc."
                : "Đang tải bộ lọc..."}
            </p>
          ) : (
            groups.map(([key, label]) => (
              <div key={key} className="gap-4 md:flex">
                <p
                  id={`filter-${key}`}
                  className="mb-2 text-sm font-semibold text-gray-400 md:mb-0 md:w-20 md:shrink-0 md:pt-1.5"
                >
                  {label}
                </p>
                <fieldset
                  aria-labelledby={`filter-${key}`}
                  className="flex max-h-40 flex-1 flex-wrap gap-2 overflow-y-auto"
                >
                  {options?.[key].map(({ text, value }) => {
                    const on =
                      key === "genres"
                        ? current.genres.includes(value)
                        : current[key] === value;
                    return (
                      <button
                        key={value}
                        type="button"
                        aria-pressed={on}
                        onClick={() => pick(key, value)}
                        className={cn(
                          "h-8 rounded-full px-3 text-sm transition-colors",
                          on
                            ? "bg-white font-semibold text-black"
                            : "bg-white/10 text-gray-200 hover:bg-white/20",
                        )}
                      >
                        {text}
                      </button>
                    );
                  })}
                </fieldset>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
