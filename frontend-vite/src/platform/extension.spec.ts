import { expect, test } from "vitest";

import { companionLibrary } from "@/platform/extension";

const item = (slug: string, more = {}) => ({ slug, title: slug, poster: "https://x/p.jpg", addedAt: 1, ...more });

test("the extension gets names and episodes only: finished titles are not followed, a title is followed once", () => {
  const watched = (slug: string) => ({ ...item(slug), episodeSlug: "02", episodeName: "Tập 02", timestamp: 1, updatedAt: 1 });
  const library = companionLibrary({
    favorites: [item("a"), item("b", { status: "done" })],
    reminders: [item("a"), item("soon")],
    history: ["1", "2", "3", "4", "5", "6"].map(watched),
  });
  expect(library.followed).toEqual([{ slug: "a", title: "a" }, { slug: "soon", title: "soon" }]);
  expect(library.watching).toHaveLength(5);
  expect(library.watching[0]).toEqual({ slug: "1", title: "1", ep: "02", episode: "Tập 02" });
});
