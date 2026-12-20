/**
 * The source itself, on whichever domain it is this month. Only it gets the viewer's cookies and may be a Referer.
 * godkit: matches animevietsub.<tld> only (frontend-vite/src/core/source/hosts.json); a source rebrand to another
 * name needs this pattern updated.
 */
export function isSourceHost(url: string) {
  try {
    // eslint-disable-next-line n/no-unsupported-features/node-builtins
    const { protocol, hostname } = new URL(url)
    return (
      protocol === "https:" && /(^|\.)animevietsub\.[a-z]{2,}$/i.test(hostname)
    )
  } catch {
    return false
  }
}

/** The source's own short link to its current domain (hosts.json officialLink) */
const OFFICIAL_LINK = "https://bit.ly/animevietsubtv"

/**
 * What the web may have the worker fetch. Any script on an allowlisted page (every localhost dev server included)
 * can call the bridge, so without this it would be an open door around CORS to any site.
 */
export const isAllowedUrl = (url: string) =>
  isSourceHost(url) || url === OFFICIAL_LINK
