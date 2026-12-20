/* eslint-disable no-undef */
import allowlist from "../../allowlist.yaml"

/** The web this extension is for: the first public site of allowlist.yaml */
export const WEB = `https://${allowlist.hosts.find(
  (host: string) => host !== "localhost" && host !== "127.0.0.1"
)}/`

/** A page of the web: a title, a search, or (with neither) the home page */
export function webUrl({ slug, ep, query }: { slug?: string; ep?: string; query?: string }) {
  const url = new URL(slug ? "watch" : query ? "search" : "", WEB)
  if (slug) url.searchParams.set("slug", slug)
  if (slug && ep) url.searchParams.set("ep", ep)
  if (!slug && query) url.searchParams.set("q", query.trim().slice(0, 100))
  return url.href
}

/** Opens it in a new tab; the web alone goes to the tab that already has it, if there is one */
export async function openWeb(target: Parameters<typeof webUrl>[0] = {}) {
  if (!target.slug && !target.query) {
    const [open] = await chrome.tabs.query({ url: `${WEB}*` })
    if (open?.id !== undefined) {
      await chrome.tabs.update(open.id, { active: true })
      await chrome.windows.update(open.windowId, { focused: true })
      return
    }
  }
  await chrome.tabs.create({ url: webUrl(target) })
}
