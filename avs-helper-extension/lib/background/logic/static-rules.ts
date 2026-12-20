/* eslint-disable no-undef */
// Rules that never change. scripts/prepare.ts writes them to extension/rules.json and the manifest declares the file,
// so Chrome has them from the moment the extension is installed and the worker does nothing for them.

// Ad requests of the source player. Same list as animevietsub-adshield-extension/rules.json plus the player's own ad
// endpoint; keep in sync with AD_URL_PARTS in frontend-vite/android/.../MainActivity.java.
const ADS: [urlFilter: string, resourceTypes: string[]][] = [
  ["||adqc.net", ["script", "xmlhttprequest", "image", "sub_frame", "other"]],
  ["||popads.net", ["script", "xmlhttprequest", "sub_frame"]],
  ["||adsterra.com", ["script", "xmlhttprequest", "sub_frame"]],
  ["||propellerads.com", ["script", "xmlhttprequest", "sub_frame"]],
  // the player's service worker re-fetches these, and a worker fetch is not typed "script"
  ["||googleapiscdn.com/static/jwplayer/vast.js", ["script", "xmlhttprequest", "other"]],
  ["||googleapiscdn.com/admin/api/ads/active", ["script", "xmlhttprequest", "other"]]
]

/** `hosts`: the sites of allowlist.yaml */
export function staticRules(hosts: string[]) {
  return [
    ...ADS.map(([urlFilter, resourceTypes]) => ({
      priority: 2,
      action: { type: "block" },
      condition: { urlFilter, resourceTypes }
    })),
    // Google avatars (comments, accounts) answer 403 to a Referer they do not know
    {
      priority: 1,
      action: {
        type: "modifyHeaders",
        requestHeaders: [{ header: "Referer", operation: "remove" }]
      },
      condition: {
        requestDomains: ["googleusercontent.com"],
        resourceTypes: ["image"],
        initiatorDomains: hosts
      }
    }
  ].map((rule, index) => ({
    id: index + 1,
    ...rule
  })) as chrome.declarativeNetRequest.Rule[]
}
