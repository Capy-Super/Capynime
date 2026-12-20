import { useOnVisible } from "@/shared/lib/use-on-visible";

interface Pages {
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
  isFetchNextPageError: boolean;
  fetchNextPage: () => Promise<unknown>;
}

/**
 * The end of an endless list: loads the next page well before the viewer gets there. After a failed page it waits for
 * a press; trying by itself it would ask the source again and again.
 */
export function LoadMore({ list }: { list: Pages }) {
  const { hasNextPage, isFetchingNextPage, isFetchNextPageError } = list;
  const load = () => void list.fetchNextPage();
  const ref = useOnVisible<HTMLDivElement>(
    load,
    hasNextPage && !isFetchingNextPage && !isFetchNextPageError,
    "1200px 0px",
  );
  if (!hasNextPage) return null;
  return (
    <div
      ref={ref}
      className="flex items-center justify-center gap-3 py-6"
      aria-live="polite"
    >
      {isFetchingNextPage ? (
        <span
          role="img"
          className="h-7 w-7 animate-spin rounded-full border-2 border-white/20 border-t-white"
          aria-label="Đang tải thêm"
        />
      ) : (
        <>
          {isFetchNextPageError && (
            <span className="text-sm text-gray-400">
              Chưa tải được trang tiếp.
            </span>
          )}
          <button
            type="button"
            onClick={load}
            className="glass-pill h-9 rounded-full border px-4 text-sm font-semibold text-gray-200 transition-colors hover:text-white"
          >
            {isFetchNextPageError ? "Thử lại" : "Tải thêm"}
          </button>
        </>
      )}
    </div>
  );
}
