/* eslint-disable no-undef */
import { isSourceHost } from "./source-host"

/**
 * The two rules behind one URL tag ("#animevsub-vsub" -> the source origin):
 * - "<tag>": a request the web sends through the worker. Only the extension itself gets that Referer.
 * - "<tag>_extra": what the page loads on its own (images, HLS segments, the player frame). Only from the sites of
 *   allowlist.yaml; the answer also gets CORS headers so hls.js may read it.
 */
export function refererRules(
  referrers: Record<string, string>,
  hosts: string[],
  extensionId: string
) {
  return Object.entries(referrers).flatMap(([tag, referer], index) => {
    const requestHeaders = [
      { header: "Referer", operation: "set", value: referer }
    ]
    return [
      {
        id: index * 2 + 1,
        priority: 1,
        action: { type: "modifyHeaders", requestHeaders },
        condition: {
          urlFilter: `${tag}|`,
          resourceTypes: ["xmlhttprequest"],
          initiatorDomains: [extensionId]
        }
      },
      {
        id: index * 2 + 2,
        priority: 1,
        action: {
          type: "modifyHeaders",
          requestHeaders,
          responseHeaders: [
            {
              header: "Access-Control-Allow-Origin",
              operation: "set",
              value: "*"
            },
            {
              header: "Access-Control-Allow-Methods",
              operation: "set",
              value: "GET, HEAD, OPTIONS"
            }
          ]
        },
        condition: {
          urlFilter: `${tag}_extra|`,
          resourceTypes: ["xmlhttprequest", "image", "media", "sub_frame"],
          initiatorDomains: hosts
        }
      }
    ]
  }) as chrome.declarativeNetRequest.Rule[]
}

/** Keeps the pairs that are safe to install: any script on an allowlisted page can send this map */
export const validReferrers = (referrers: unknown): Record<string, string> =>
  Object.fromEntries(
    Object.entries(
      referrers && typeof referrers === "object" ? referrers : {}
    ).filter(
      ([tag, referer]) =>
        /^#[\w-]{1,40}$/.test(tag) &&
        typeof referer === "string" &&
        isSourceHost(referer)
    )
  )

/** Same content whatever the order of the keys: Chrome gives rules back with its own */
const canonical = (value: unknown): string =>
  JSON.stringify(value, (_key, item) =>
    item && typeof item === "object" && !Array.isArray(item)
      ? Object.fromEntries(
          Object.entries(item).sort(([a], [b]) => (a < b ? -1 : 1))
        )
      : item
  )
const byId = (rules: chrome.declarativeNetRequest.Rule[]) =>
  canonical([...rules].sort((a, b) => a.id - b.id))

// eslint-disable-next-line functional/no-let
let queue: Promise<unknown> = Promise.resolve()

/**
 * Makes `rules` the only dynamic rules. Nothing is written when they are in place already (every page load and every
 * start of the worker asks for the same ones). When they differ, the old go and the new come in one call, which
 * Chrome applies as a whole: with two calls there was a moment without any rule, and a player frame opened right
 * then, as on a reload of the watch page, reached the CDN without a Referer and was refused.
 */
export function installRules(rules: chrome.declarativeNetRequest.Rule[]) {
  const run = queue.then(async () => {
    const current = await chrome.declarativeNetRequest.getDynamicRules()
    if (byId(current) === byId(rules)) return
    await chrome.declarativeNetRequest.updateDynamicRules({
      removeRuleIds: current.map((rule) => rule.id),
      addRules: rules
    })
  })
  queue = run.catch(() => undefined)
  return run
}
