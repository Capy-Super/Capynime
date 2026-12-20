import { CircleAlert, ExternalLink, RotateCw } from "lucide-react";
import type { ReactNode } from "react";

import { C_URL } from "@/core/source/hosts";
import { isRefused } from "@/core/source/refused";
import { faultOf } from "@/platform/report";
import { cn } from "@/shared/lib/utils";
import { CopyReport } from "@/shared/ui/CopyReport";

const BUTTON =
  "inline-flex h-10 items-center gap-2 rounded-full px-6 font-semibold disabled:opacity-60";

/** The source asks for its browser check: only the viewer can pass it, on the source's own page */
export function VerifySourceLink() {
  return (
    <a
      href={C_URL}
      target="_blank"
      rel="noreferrer"
      className={cn(BUTTON, "bg-white/10 text-white hover:bg-white/20")}
    >
      <ExternalLink className="h-4 w-4" aria-hidden />
      Mở AnimeVietsub
    </a>
  );
}

export const REFUSED_HINT =
  "AnimeVietsub đang yêu cầu xác minh. Mở trang của họ, xác minh xong rồi quay lại bấm Thử lại.";

/** Something did not load: what, why when it is known, and a way to try again */
export function LoadError({
  title,
  hint = "Kiểm tra kết nối rồi thử lại.",
  error,
  onRetry,
  busy = false,
  children,
  className,
}: {
  title: string;
  hint?: string;
  error?: unknown;
  onRetry: () => void;
  /** the retry is under way */
  busy?: boolean;
  /** more ways out, next to the retry button */
  children?: ReactNode;
  className?: string;
}) {
  const refused = isRefused(error);
  return (
    <div
      role="alert"
      className={cn(
        "glass-card mx-auto max-w-md space-y-4 rounded-3xl p-8 text-center",
        className,
      )}
    >
      <CircleAlert className="mx-auto h-12 w-12 text-primaryRed" aria-hidden />
      <div>
        <p className="text-lg font-bold text-white">{title}</p>
        <p className="mt-1 text-sm text-gray-400">
          {refused ? REFUSED_HINT : hint}
        </p>
      </div>
      <div className="flex flex-wrap justify-center gap-3">
        {refused && <VerifySourceLink />}
        <button
          type="button"
          onClick={onRetry}
          disabled={busy}
          className={cn(BUTTON, "bg-white text-black")}
        >
          <RotateCw
            className={cn("h-4 w-4", busy && "animate-spin")}
            aria-hidden
          />
          Thử lại
        </button>
        {children}
      </div>
      <CopyReport problem={`${title}: ${faultOf(error)}`} />
    </div>
  );
}
