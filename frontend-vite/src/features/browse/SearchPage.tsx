import { useNavigate, useSearch } from "@tanstack/react-router";
import { Search, SearchX, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";

import { useSearchPages } from "@/core/queries";
import { LoadMore } from "@/features/browse/components/LoadMore";
import { PosterTile } from "@/features/browse/components/PosterTile";
import { uniqueTitles } from "@/features/browse/model/unique-titles";
import { InfoModal } from "@/features/title";
import { useDebounce } from "@/shared/lib/useDebounce";
import { LoadError } from "@/shared/ui/LoadError";
import { PosterGridSkeleton } from "@/shared/ui/skeletons";

const SUGGESTIONS = [
  "One Piece",
  "Chú Thuật Hồi Chiến",
  "Thám Tử Conan",
  "Solo Leveling",
  "Bleach",
  "Naruto",
];

/** /search?q=: results as the viewer types. The words are in the address, so a reload or a shared link keeps them */
export default function SearchPage() {
  const navigate = useNavigate();
  const inUrl = useSearch({
    from: "/search",
    select: (search) => search.q ?? "",
  });
  const [typed, setTyped] = useState(inUrl);
  const query = useDebounce(typed.trim(), 350);
  // what this page wrote to the address itself; anything else there is a new search from the header or a link
  const written = useRef(inUrl);

  useEffect(() => {
    if (inUrl === written.current) return;
    written.current = inUrl;
    setTyped(inUrl);
  }, [inUrl]);
  useEffect(() => {
    if (query === written.current) return;
    written.current = query;
    void navigate({
      to: "/search",
      search: query ? { q: query } : {},
      replace: true,
      resetScroll: false,
    });
  }, [query, navigate]);

  const list = useSearchPages(query);
  const results = useMemo(
    () => uniqueTitles(list.data?.pages.flatMap((page) => page.items) ?? []),
    [list.data],
  );

  return (
    <div className="mx-auto max-w-7xl space-y-5 px-4 pt-4 pb-6 md:space-y-6 md:px-8 md:py-10">
      <div className="max-w-2xl space-y-4">
        <h1 className="font-display text-3xl font-bold tracking-tight text-white md:text-4xl">
          Tìm kiếm
        </h1>
        <div className="glass-field flex h-14 items-center gap-3 rounded-full px-5 focus-within:!border-primaryRed">
          <Search aria-hidden className="h-4 w-4 shrink-0 text-primaryRed" />
          <input
            type="search"
            aria-label="Tên anime"
            placeholder="Tên anime, ví dụ: One Piece, Conan..."
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            className="min-w-0 flex-1 bg-transparent text-base text-white placeholder:text-gray-400 focus:outline-none [&::-webkit-search-cancel-button]:hidden"
          />
          {typed && (
            <button
              type="button"
              aria-label="Xoá"
              onClick={() => setTyped("")}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-gray-300 hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 text-sm">
        <span className="text-gray-400">Gợi ý:</span>
        {SUGGESTIONS.map((name) => (
          <button
            type="button"
            key={name}
            onClick={() => setTyped(name)}
            className="glass-chip h-9 rounded-full px-4 text-gray-200 transition-colors hover:text-white"
          >
            {name}
          </button>
        ))}
      </div>

      {query && list.isPending ? (
        <PosterGridSkeleton />
      ) : results.length > 0 ? (
        <section className="space-y-4">
          <h2 className="text-lg font-bold text-white" role="status">
            Kết quả cho &ldquo;{query}&rdquo;
          </h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 md:gap-6 lg:grid-cols-5 xl:grid-cols-6">
            {results.map((anime) => (
              <PosterTile key={anime.slug || anime.title} anime={anime} />
            ))}
          </div>
          <LoadMore list={list} />
        </section>
      ) : list.isError ? (
        <LoadError
          title="Chưa tìm được"
          error={list.error}
          onRetry={() => void list.refetch()}
          busy={list.isFetching}
        />
      ) : query ? (
        <div
          role="status"
          className="glass-card space-y-3 rounded-3xl px-6 py-12 text-center"
        >
          <SearchX className="mx-auto h-10 w-10 text-gray-400" aria-hidden />
          <p className="text-base font-semibold text-white">
            Không có anime nào khớp với &ldquo;{query}&rdquo;
          </p>
          <p className="mx-auto max-w-sm text-sm text-gray-400">
            Thử tên ngắn hơn, hoặc tên gốc tiếng Nhật, tiếng Anh.
          </p>
        </div>
      ) : null}

      <InfoModal />
    </div>
  );
}
