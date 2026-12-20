import { QueryClient } from "@tanstack/react-query";
import { beforeEach, expect, test, vi } from "vitest";

import { animeApi } from "@/core/anime-api";
import { configureCore } from "@/core/configure";
import { detailQuery, refreshDetail } from "@/core/queries";
import { parsers } from "@/core/source/endpoints/parsers";
import detailPage from "@/core/source/endpoints/__fixtures__/data/phim/tonikaku-kawaii-a3860.txt?raw";

const get = vi.fn();
const reply = (url: string, data: string, status = 200) => ({
  url: url.split("#")[0],
  status,
  data,
  headers: {},
});
const episodes = (hash: string) =>
  `<div id="list-server"><ul class="list-episode"><li class="episode"><a data-id="7" data-play="api" data-hash="${hash}">01</a></li></ul></div>`;

beforeEach(() => {
  get.mockReset();
  configureCore({
    transport: { version: "test", get, post: vi.fn() },
    // biome-ignore lint/suspicious/noExplicitAny: the parsers by name, as the worker runs them
    parse: async (name, ...args) => (parsers[name] as any)(...args),
  });
});

/** The title page answers; its watch page answers `watch` */
const site = (watch: (url: string) => unknown) =>
  get.mockImplementation(async ({ url }: { url: string }) =>
    url.includes("xem-phim") ? watch(url) : reply(url, detailPage),
  );

test("episodes that fail to load are an error, not a title without episodes", async () => {
  site((url) => reply(url, "busy", 429));
  await expect(animeApi.getAnimeDetails("a-a1")).rejects.toMatchObject({
    status: 429,
  });
  // and nothing of it is kept: the next try gets them
  site((url) => reply(url, episodes("h1")));
  const { data } = await animeApi.getAnimeDetails("a-a1");
  expect(data.episodes.map((e) => e.hash)).toEqual(["h1"]);
  expect(data.isUpcoming).toBe(false);
});

test("no watch page (404) is an upcoming title", async () => {
  site((url) => reply(url, "", 404));
  const { data } = await animeApi.getAnimeDetails("b-a2");
  expect(data.isUpcoming).toBe(true);
  expect(data.episodes).toEqual([]);
});

test("refreshDetail gets a new episode hash past every cache", async () => {
  const client = new QueryClient();
  site((url) => reply(url, episodes("old")));
  await client.fetchQuery(detailQuery("c-a3"));
  site((url) => reply(url, episodes("new")));
  // within the stale time the cached one answers...
  const cached = await client.fetchQuery(detailQuery("c-a3"));
  expect(cached.data.episodes[0].hash).toBe("old");
  // ...a retry must not
  const fresh = await refreshDetail(client, "c-a3");
  expect(fresh.data.episodes[0].hash).toBe("new");
});
