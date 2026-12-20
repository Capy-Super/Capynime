// New episodes of what the viewer follows, read from the source's home page ("Mới cập nhật"). A worker has no
// DOMParser, so this picks the few fields it needs out of the markup; the web's real parser stays in frontend-vite.

export interface Followed {
  slug: string
  title: string
}
export interface LatestEpisode extends Followed {
  episode: string
}
export interface Library {
  /** saved titles and reminders */
  followed: Followed[]
  /** what is being watched, newest first, for the popup */
  watching: (Followed & { ep: string; episode: string })[]
}

const ENTITIES: Record<string, string> = {
  amp: "&",
  quot: '"',
  lt: "<",
  gt: ">",
  nbsp: " "
}
const decode = (text: string) =>
  text
    .replace(/<[^>]*>/g, "")
    .replace(/&#(\d+);/g, (_all, code) => String.fromCodePoint(Number(code)))
    .replace(/&(\w+);/g, (all, name) => ENTITIES[name] ?? all)
    .replace(/\s+/g, " ")
    .trim()

/** The titles of the latest-updates list of the home page, or of the first list of any other page */
export function latestEpisodes(html: string): LatestEpisode[] {
  const home = html.search(/id\s*=\s*["']single-home["']/)
  const start =
    home === -1 ? html.search(/class\s*=\s*["'][^"']*\bMovieList\b/) : home
  if (start === -1) return []
  const rest = html.slice(start + 1)
  const end = home === -1 ? -1 : rest.search(/id\s*=\s*["'][\w-]+-home["']/)
  const found = new Map<string, LatestEpisode>()
  for (const card of (end === -1 ? rest : rest.slice(0, end))
    .split(/\bTPostMv\b/)
    .slice(1)) {
    const slug = card.match(/\/phim\/([\w-]+)\//)?.[1]
    const title = card.match(/class="[^"]*\bTitle\b[^"]*"[^>]*>([\s\S]*?)<\//)?.[1]
    const episode = card.match(
      /class="[^"]*\bmli-eps\b[^"]*"[^>]*>[\s\S]*?<i[^>]*>([\s\S]*?)<\/i>/
    )?.[1]
    if (slug && !found.has(slug))
      found.set(slug, {
        slug,
        title: decode(title ?? ""),
        episode: decode(episode ?? "")
      })
  }
  return [...found.values()]
}

/**
 * Whether `episode` comes after `seen`, by number: the source's lists write the same one as "5", "05" or "05/12", and
 * a word ("Full") in place of a number says nothing about what is new.
 */
export function isLater(episode: string, seen: string) {
  if (!episode || !seen) return Boolean(episode)
  const number = (label: string) => Number(label.match(/\d+/)?.[0] ?? Number.NaN)
  return number(episode) > number(seen)
}

/**
 * What is new since the last look. `seen` keeps the episode each followed title was last met with ("" when it was not
 * in the list); a title followed since then is only noted down, or following one would announce what is already out.
 */
export function newEpisodes(
  seen: Record<string, string>,
  followed: Followed[],
  latest: LatestEpisode[]
) {
  const now = new Map<string, LatestEpisode>()
  for (const item of latest) if (!now.has(item.slug)) now.set(item.slug, item)
  const next: Record<string, string> = {}
  const fresh: LatestEpisode[] = []
  for (const { slug, title } of followed) {
    const item = now.get(slug)
    const later = isLater(item?.episode ?? "", seen[slug] ?? "")
    next[slug] = (later && item?.episode) || seen[slug] || ""
    if (slug in seen && later && item)
      fresh.push({ slug, title: title || item.title, episode: item.episode })
  }
  return { seen: next, fresh }
}

const text = (value: unknown, max = 200) =>
  typeof value === "string" ? value.slice(0, max) : ""

/** The library as the web sends it, cut down to what is expected: any script on an allowlisted page can send one */
export function cleanLibrary(value: unknown): Library {
  const { followed, watching } = (value ?? {}) as Record<string, unknown>
  const list = (items: unknown, max: number) =>
    (Array.isArray(items) ? items : [])
      .slice(0, max)
      .map((item) => ({
        slug: text(item?.slug),
        title: text(item?.title),
        ep: text(item?.ep, 40),
        episode: text(item?.episode, 40)
      }))
      .filter((item) => /^[\w-]+$/.test(item.slug))
  return {
    followed: list(followed, 1000).map(({ slug, title }) => ({ slug, title })),
    watching: list(watching, 5)
  }
}
