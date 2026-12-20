import { readFileSync } from "node:fs"

import { expect, test } from "vitest"

import { cleanLibrary, latestEpisodes, newEpisodes } from "./episodes"
import { isNewer, newerRelease } from "./version"

const FIXTURES =
  "../../frontend-vite/src/core/source/endpoints/__fixtures__/"

test("reads the same latest list as the web's parser", () => {
  const html = readFileSync(`${FIXTURES}data/index.txt`, "utf8")
  const expected = JSON.parse(readFileSync(`${FIXTURES}assets/index.json`, "utf8"))
  const latest = latestEpisodes(html)
  expect(latest.length).toBeGreaterThan(5)
  expect(latest.map((item) => `/phim/${item.slug}/`)).toEqual(
    expected.lastUpdate.map((item: { path: string }) => item.path)
  )
  expect(latest.map((item) => item.title)).toEqual(
    expected.lastUpdate.map((item: { name: string }) => item.name.trim())
  )
  expect(latestEpisodes("<h1>Xác minh</h1>")).toEqual([])
})

const title = (slug: string) => ({ slug, title: slug.toUpperCase() })
const out = (slug: string, episode: string) => ({ ...title(slug), episode })

test("announces a new episode once, and nothing for a title just followed", () => {
  const first = newEpisodes({}, [title("a"), title("soon")], [out("a", "5")])
  expect(first.fresh).toEqual([])
  expect(first.seen).toEqual({ a: "5", soon: "" })
  const second = newEpisodes(first.seen, [title("a"), title("soon"), title("b")], [out("a", "6"), out("soon", "1"), out("b", "9")])
  expect(second.fresh.map((item) => item.slug + item.episode)).toEqual(["a6", "soon1"])
  const third = newEpisodes(second.seen, [title("a"), title("soon"), title("b")], [out("a", "6")])
  expect(third.fresh).toEqual([])
  // dropped out of the list: what was seen stays, or it would be news again when it returns
  expect(third.seen).toEqual({ a: "6", soon: "1", b: "9" })
})

test("the same episode written another way is no news", () => {
  const follow = [title("a")]
  for (const label of ["05", "5", "5/12", "Full"])
    expect(newEpisodes({ a: "05" }, follow, [out("a", label)]).fresh).toEqual([])
  expect(newEpisodes({ a: "05/12" }, follow, [out("a", "6")]).fresh).toHaveLength(1)
})

test("a library from a page is cut down to what is expected", () => {
  const clean = cleanLibrary({
    followed: [{ slug: "a-a1", title: "A", evil: 1 }, { slug: "../x" }, null, 5],
    watching: Array.from({ length: 9 }, (_, i) => ({ slug: `s${i}`, ep: 3 }))
  })
  expect(clean.followed).toEqual([{ slug: "a-a1", title: "A" }])
  expect(clean.watching).toHaveLength(5)
  expect(clean.watching[0].ep).toBe("")
  expect(cleanLibrary("nope")).toEqual({ followed: [], watching: [] })
})

test("releases: the newest extension, not the Android app's, and only when newer", () => {
  const releases = [{ tag_name: "native-v9.0.0" }, { tag_name: "ext-v1.9.0" }, { tag_name: "ext-v1.10.0" }, { tag_name: "ext-v2.0.0", draft: true }]
  expect(newerRelease(releases, "1.1.0")).toBe("1.10.0")
  expect(newerRelease(releases, "1.10.0")).toBeNull()
  expect(newerRelease({ message: "rate limited" }, "1.1.0")).toBeNull()
  expect(isNewer("1.1.0", "1.0.48")).toBe(true)
})
