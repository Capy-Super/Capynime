import { Check, Share2 } from "lucide-react";
import { useState } from "react";

import { formatTime } from "@/core/format";
import { useProgressStore } from "@/core/player/progress";
import type { WatchSession } from "@/features/player/hooks/use-watch-session";
import { shareLink } from "@/platform/share";
import { PUBLIC_WEB } from "@/shared/lib/public-web";

// before this there is nothing worth pointing at: the link opens the episode from its start
const WORTH_S = 30;

/** Shares the episode, at the moment being watched once it is past the first seconds */
export function ShareButton({ watch }: { watch: WatchSession }) {
  const [result, setResult] = useState<string | null>(null);
  const share = async () => {
    if (!watch.anime) return;
    // the position the player keeps, saved every few seconds
    const at = watch.progressKey
      ? (useProgressStore.getState().entries[watch.progressKey]?.t ?? 0)
      : 0;
    const url = new URL("/watch", PUBLIC_WEB);
    url.searchParams.set("slug", watch.slug);
    if (watch.episode) url.searchParams.set("ep", watch.episode.name);
    const timed = at > WORTH_S;
    if (timed) url.searchParams.set("t", String(Math.floor(at)));
    const how = await shareLink(
      `${watch.anime.title} · ${watch.episodeName}`,
      url.href,
    );
    if (how === "shared") return;
    setResult(
      how === "failed"
        ? "Không chép được"
        : timed
          ? `Đã chép, từ ${formatTime(at)}`
          : "Đã chép link",
    );
    setTimeout(() => setResult(null), 2500);
  };
  const Icon = result?.startsWith("Đã") ? Check : Share2;
  return (
    <button
      type="button"
      onClick={() => void share()}
      className="glass-pill flex h-9 items-center gap-2 whitespace-nowrap rounded-full px-3 sm:px-4 text-sm font-semibold text-gray-200 transition-colors hover:text-white"
    >
      <Icon aria-hidden className="h-3.5 w-3.5" />
      <span role="status" className={result ? undefined : "max-sm:sr-only"}>
        {result ?? "Chia sẻ"}
      </span>
    </button>
  );
}
