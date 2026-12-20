import { useQueryClient } from "@tanstack/react-query";
import { useNavigate, useSearch } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";

import { formatEpisodeName } from "@/core/format";
import { pickEpisode } from "@/core/player/pick-episode";
import { progressKey } from "@/core/player/progress";
import { episodeNumberOf, searchNames } from "@/core/player/skip-times";
import {
  refreshDetail,
  streamQuery,
  useAnimeDetailQuery,
  useStreamQuery,
} from "@/core/queries";
import { isRefused } from "@/core/source/refused";
import { useHistoryStore } from "@/core/stores/history";
import type { Episode } from "@/core/types/anime";
import { rememberPlayerOrigin } from "@/platform/preconnect";

/**
 * The watch page's state: the title of ?slug=, the episode that plays (the linked one, else where the viewer left
 * off, else the first), its stream, the history entry, and moving on to the next episode.
 */
export function useWatchSession() {
  const { slug, ep: requested = "", t } = useSearch({ from: "/watch" });
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  // ?t= of a shared link counts once, for the episode it came with; a reload later resumes as usual
  const [shared] = useState({ slug, ep: requested, at: Number(t) });
  // biome-ignore lint/correctness/useExhaustiveDependencies: on arrival only
  useEffect(() => {
    if (t)
      void navigate({
        to: "/watch",
        search: { slug, ep: requested || undefined },
        replace: true,
        resetScroll: false,
      });
  }, []);
  const startAt =
    shared.at > 0 && shared.slug === slug && shared.ep === requested
      ? shared.at
      : undefined;
  const addToHistory = useHistoryStore((s) => s.addToHistory);
  const getAnimeHistory = useHistoryStore((s) => s.getAnimeHistory);
  const favorites = useHistoryStore((s) => s.favorites);
  const toggleFavorite = useHistoryStore((s) => s.toggleFavorite);

  // another part of the same show is loading (isPlaceholderData): the page stays, only the player and episodes wait
  const {
    data: detailRes,
    error,
    isFetching,
    refetch,
    isPlaceholderData: switchingPart,
  } = useAnimeDetailQuery(slug);
  const anime = detailRes?.data;
  const episodes = anime?.episodes || [];

  const episode: Episode | null = useMemo(
    // the list on screen still belongs to the previous part: no episode, so no stream is asked for
    () =>
      switchingPart
        ? null
        : (pickEpisode(
            episodes,
            requested,
            getAnimeHistory(slug)?.episodeSlug,
          ) ?? null),
    [episodes, requested, slug, getAnimeHistory, switchingPart],
  );

  // The page opens with the title as it was kept, and a moment later the fresh one brings a new hash for the same
  // episode. The episode on screen stays with the hash it already got its stream for: another one means another
  // player URL, and the frame would start over in front of the viewer.
  const [asked, setAsked] = useState(episode);
  const settled =
    asked !== null &&
    asked.id === episode?.id &&
    queryClient.getQueryState(
      streamQuery(asked.hash, asked.id, asked.play || "api").queryKey,
    )?.status === "success";
  if (!settled && asked !== episode) setAsked(episode);
  const source = settled ? asked : episode;

  const stream = useStreamQuery(
    source?.hash || "",
    source?.id || "",
    source?.play || "api",
  );
  const streamData = stream.data?.data;

  // Another try starts from the title's page: the hash the stream is asked with expires, so asking again with the
  // one at hand (kept for hours, across reloads) could fail forever. A new hash is a new query; the same one is
  // simply asked again.
  const [renewing, setRenewing] = useState(false);
  const renewStream = async () => {
    setRenewing(true);
    const fresh = await refreshDetail(queryClient, slug).catch(() => undefined);
    const now = fresh?.data.episodes.find((e) => e.id === episode?.id);
    if (now && now.hash !== source?.hash) setAsked(now);
    else await stream.refetch();
    setRenewing(false);
  };

  // the next episode can open its connection to the player host before /ajax/player answers (app/router.tsx)
  useEffect(() => {
    if (streamData?.embedUrl) rememberPlayerOrigin(streamData.embedUrl);
  }, [streamData?.embedUrl]);

  // into the history once the episode really has a stream
  // biome-ignore lint/correctness/useExhaustiveDependencies: the entry changes with these fields only
  useEffect(() => {
    if (!anime || !episode || !streamData?.playerUrl) return;
    addToHistory({
      slug: anime.slug,
      title: anime.title,
      poster: anime.poster || anime.image || "",
      episodeSlug: episode.name,
      episodeId: episode.id,
      episodeName: formatEpisodeName(episode.name),
      genres: anime.genres,
      timestamp: Date.now(),
    });
  }, [
    anime?.slug,
    anime?.title,
    anime?.poster,
    episode?.name,
    streamData?.playerUrl,
    addToHistory,
  ]);

  const index = episodes.findIndex((e) => e.id === episode?.id);
  const next =
    index >= 0 && index < episodes.length - 1 ? episodes[index + 1] : undefined;
  const select = (ep: Episode) =>
    void navigate({
      to: "/watch",
      search: { slug, ep: ep.name },
      resetScroll: false,
    });

  return {
    slug,
    anime,
    error,
    isRetrying: isFetching,
    retry: () => void refetch(),
    switchingPart,
    episodes,
    episode,
    startAt,
    episodeName: episode ? formatEpisodeName(episode.name) : "",
    streamData,
    streamFailed: stream.isError && !stream.isFetching && !renewing,
    streamRefused: isRefused(stream.error),
    refetchStream: () => void renewStream(),
    progressKey:
      anime && episode ? progressKey(anime.slug, episode.id) : undefined,
    skipLookup: anime && {
      slug: anime.slug,
      names: searchNames(anime.title, anime.subTitle),
      year: Number(anime.year) || undefined,
      episode: episode ? episodeNumberOf(episode.name) : null,
    },
    select,
    hasNext: Boolean(next),
    playNext: () => next && select(next),
    // at 80 % of an episode: the next one's stream is fetched so switching is instant
    prefetchNext: () => {
      if (next?.hash && next.id)
        void queryClient.prefetchQuery(
          streamQuery(next.hash, next.id, next.play || "api"),
        );
    },
    isFavorite: Boolean(
      anime?.slug && favorites.some((f) => f.slug === anime.slug),
    ),
    toggleFavorite: () =>
      anime &&
      toggleFavorite({
        slug: anime.slug,
        title: anime.title,
        poster: anime.poster || anime.image || "",
        genres: anime.genres,
        year: anime.year,
        rating: anime.rating,
      }),
  };
}

export type WatchSession = ReturnType<typeof useWatchSession>;
