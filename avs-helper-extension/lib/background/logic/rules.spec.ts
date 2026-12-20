import { beforeEach, describe, expect, test, vi } from "vitest"

import { installRules, refererRules, validReferrers } from "./install-referers"
import { isAllowedUrl, isSourceHost } from "./source-host"
import { staticRules } from "./static-rules"

const HOSTS = ["localhost", "anime-cinema-vite.vercel.app"]
const rulesFor = (host: string) =>
  refererRules({ "#animevsub-vsub": `https://${host}/` }, HOSTS, "extid")

/** Chrome's dynamic rules, with the moments nobody should ever see: an update that leaves them empty */
// eslint-disable-next-line functional/no-let
let store: chrome.declarativeNetRequest.Rule[] = []
const update = vi.fn(async ({ removeRuleIds = [], addRules = [] }) => {
  store = store
    .filter((rule) => !removeRuleIds.includes(rule.id))
    .concat(addRules)
})
beforeEach(() => {
  store = []
  update.mockClear()
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  ;(globalThis as any).chrome = {
    declarativeNetRequest: {
      getDynamicRules: async () => structuredClone(store),
      updateDynamicRules: update
    }
  }
})

describe("Referer rules", () => {
  test("two rules: the extension's own requests, and what the web loads by itself", () => {
    const rules = rulesFor("animevietsub.zone")
    expect(rules.map((rule) => rule.condition.urlFilter)).toEqual([
      "#animevsub-vsub|",
      "#animevsub-vsub_extra|"
    ])
    expect(rules.map((rule) => rule.condition.initiatorDomains)).toEqual([
      ["extid"],
      HOSTS
    ])
  })

  test("the same rules again write nothing, whatever order Chrome gives them back in", async () => {
    await installRules(rulesFor("animevietsub.zone"))
    store = store
      .map(
        (rule) =>
          Object.fromEntries(
            Object.entries(rule).reverse()
          ) as unknown as typeof rule
      )
      .reverse()
    await installRules(rulesFor("animevietsub.zone"))
    expect(update).toHaveBeenCalledTimes(1)
  })

  test("a new host replaces them in one call: never a moment without rules", async () => {
    await installRules(rulesFor("animevietsub.zone"))
    await Promise.all([
      installRules(rulesFor("animevietsub.new")),
      installRules(rulesFor("animevietsub.next"))
    ])
    expect(update).toHaveBeenCalledTimes(3)
    for (const [call] of update.mock.calls) expect(call.addRules).toHaveLength(2)
    expect(JSON.stringify(store)).toContain("animevietsub.next")
    expect(store).toHaveLength(2)
  })

  test("an update from 1.0.47 sweeps its 56 rules away", async () => {
    store = Array.from({ length: 56 }, (_, index) => ({
      id: index < 48 ? index + 1 : 8000 + index
    })) as typeof store
    await installRules(rulesFor("animevietsub.zone"))
    expect(store.map((rule) => rule.id)).toEqual([1, 2])
    expect(update).toHaveBeenCalledTimes(1)
  })

  test("only a source host can become a Referer", () => {
    expect(
      validReferrers({
        "#animevsub-vsub": "https://animevietsub.zone/",
        "#x": "https://evil.com/",
        "no-tag": "https://animevietsub.zone/",
        "#y": 5
      })
    ).toEqual({ "#animevsub-vsub": "https://animevietsub.zone/" })
    expect(validReferrers(undefined)).toEqual({})
  })
})

test("static rules have ids of their own and never touch a page outside the allowlist's images", () => {
  const rules = staticRules(HOSTS)
  expect(rules.map((rule) => rule.id)).toEqual([1, 2, 3, 4, 5, 6, 7])
  expect(rules.at(-1)?.condition.initiatorDomains).toEqual(HOSTS)
})

test("the worker fetches the source and its official link, nothing else", () => {
  expect(isSourceHost("https://animevietsub.zone/ajax/player")).toBe(true)
  expect(isSourceHost("https://www.animevietsub.moe/")).toBe(true)
  expect(isAllowedUrl("https://bit.ly/animevietsubtv")).toBe(true)
  for (const url of [
    "https://google.com/",
    "https://bit.ly/other",
    "http://animevietsub.zone/",
    "https://animevietsub.zone.evil.com/",
    "https://evilanimevietsub.zone/",
    "javascript:alert(1)",
    "not a url"
  ])
    expect(isAllowedUrl(url)).toBe(false)
})
