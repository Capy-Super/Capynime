import { useEffect, useState } from "react";

/**
 * Tries a broken episode once more by itself: most failures right after a page load are gone on the second try (an
 * expired link, a request that left before the extension was ready). Answers whether it is broken for good, i.e.
 * the automatic try did not help; what happens then is up to the viewer. `hopeless`: asking again cannot help (the
 * source wants its browser check passed), so it is not tried.
 */
export function useAutoRetry(
  broken: boolean,
  episodeKey: string | undefined,
  retry: () => void,
  hopeless = false,
): boolean {
  const key = episodeKey ?? "";
  const [tried, setTried] = useState<string | null>(null);
  // biome-ignore lint/correctness/useExhaustiveDependencies: retry is a new closure every render
  useEffect(() => {
    if (!broken || hopeless || tried === key) return;
    setTried(key);
    retry();
  }, [broken, hopeless, key, tried]);
  return broken && (hopeless || tried === key);
}
