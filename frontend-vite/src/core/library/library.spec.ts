import { beforeEach, describe, expect, test } from "vitest";

import type { ScheduleDay } from "@/core/anime-api";
import { watchStats } from "@/core/library/stats";
import { sortFavorites, statusOf } from "@/core/library/status";
import { tasteShelf, topGenres } from "@/core/library/taste";
import { nextAiring } from "@/core/schedule";
import { FILTER_PATH, filterPage, filterPath, NO_FILTER, parseFilterPath } from "@/core/source/filter";
import { makeBackup, mergeBackup, parseBackup } from "@/core/stores/backup";
import { useHistoryStore } from "@/core/stores/history";
import { useSearchesStore } from "@/core/stores/searches";

const fav = (slug: string, more = {}) => ({ slug, title: slug, poster: "", addedAt: 1, ...more });

test("status: the viewer's mark wins over what the history says", () => {
  expect(statusOf(fav("a"), [])).toBe("planned");
  expect(statusOf(fav("a"), [{ slug: "a" }])).toBe("watching");
  expect(statusOf(fav("a", { status: "done" }), [{ slug: "a" }])).toBe("done");
});

test("favorites sort by date, name or rating", () => {
  const items = [fav("b", { addedAt: 3, rating: "7" }), fav("a", { addedAt: 1, rating: 9 }), fav("c", { addedAt: 2 })];
  const order = (by: Parameters<typeof sortFavorites>[1]) => sortFavorites(items, by).map((i) => i.slug).join("");
  expect(order("added")).toBe("bca");
  expect(order("title")).toBe("abc");
  expect(order("rating")).toBe("abc");
});

test("taste: a title counts once, and one title alone is no taste", () => {
  const genres = topGenres(
    [fav("a", { genres: ["Action", "Comedy"] }), fav("b", { genres: ["Action"] })],
    [{ slug: "a", genres: ["Action"] }],
  );
  expect(genres[0]).toEqual({ name: "Action", count: 2 });
  const menu = [{ items: [{ label: "ACTION", path: "/the-loai/hanh-dong/" }, { label: "Comedy", path: "/season/x/" }] }];
  expect(tasteShelf(genres, menu)?.path).toBe("/the-loai/hanh-dong/");
  expect(tasteShelf(topGenres([fav("a", { genres: ["Action"] })], []), menu)).toBeNull();
});

test("stats add up what was played; credits left over still count as watched", () => {
  const entry = (t: number, d: number) => ({ t, d, at: 0 });
  const stats = watchStats({ "x-a1:1": entry(1300, 1440), "x-a1:2": entry(500, 1440), "y-a2:9": entry(1800, 1800), bad: entry(5, 0) });
  expect(stats).toMatchObject({ finished: 2, titles: 2 });
  expect(stats.hours).toBeCloseTo(1);
});

test("the next episode is the first one still to air", () => {
  const item = (slug: string, at?: number) => ({ anime: fav(slug), time: "", at });
  const days = [{ day: "", items: [item("a", 50), item("a", 300), item("b")] }, { day: "", items: [item("a", 200)] }] as ScheduleDay[];
  expect(nextAiring(days, "a", 100)).toBe(200);
  expect(nextAiring(days, "b", 100)).toBeUndefined();
});

describe("filter paths", () => {
  test("go there and back", () => {
    const filter = { type: "tv", genres: ["4", "12"], season: "winter", year: "2026", sort: "view" };
    expect(filterPath(filter)).toBe("/danh-sach/tv/4-12/winter/2026/?sort=view");
    expect(parseFilterPath(filterPath(filter))).toEqual(filter);
    expect(filterPage(filterPath(filter), 3)).toBe("/danh-sach/tv/4-12/winter/2026/trang-3.html?sort=view");
    expect(filterPath(NO_FILTER)).toBe("/danh-sach/all/all/all/all/");
  });
  test("the source's other lists and anything odd are not filters", () => {
    expect(parseFilterPath("/danh-sach/list-tron-bo/")).toBeNull();
    for (const path of ["/danh-sach/../all/all/all/", "/danh-sach/a/b/c/d/?sort=x&y=1", "//evil.com/a/b/c/d/"])
      expect(FILTER_PATH.test(path)).toBe(false);
  });
});

describe("what the viewer keeps", () => {
  beforeEach(() => {
    useHistoryStore.setState({ history: [], favorites: [], reminders: [] });
    useSearchesStore.setState({ recent: [] });
  });
  test("a backup carries marks, genres and reminders; an older file without them still opens", () => {
    useHistoryStore.setState({ favorites: [fav("a", { status: "done", genres: ["Action"], rating: 8 })] });
    useHistoryStore.getState().toggleReminder({ slug: "soon", title: "Soon", poster: "" });
    const file = JSON.stringify(makeBackup());
    useHistoryStore.setState({ favorites: [], reminders: [] });
    mergeBackup(parseBackup(file));
    expect(useHistoryStore.getState().favorites[0]).toMatchObject({ status: "done", genres: ["Action"], rating: 8 });
    expect(useHistoryStore.getState().reminders[0].slug).toBe("soon");
    const old = parseBackup(JSON.stringify({ kind: "capynime-backup", favorites: [fav("z", { status: "hacked" })] }));
    expect(old.reminders).toEqual([]);
    expect(old.favorites[0].status).toBeUndefined();
  });
  test("recent searches: newest first, once each, eight at most", () => {
    const { remember } = useSearchesStore.getState();
    for (let i = 0; i < 10; i++) remember(`anime ${i}`);
    remember("ANIME 5");
    remember("a");
    const { recent } = useSearchesStore.getState();
    expect(recent).toHaveLength(8);
    expect(recent[0]).toBe("ANIME 5");
    expect(recent.filter((q) => q.toLowerCase() === "anime 5")).toHaveLength(1);
  });
});
