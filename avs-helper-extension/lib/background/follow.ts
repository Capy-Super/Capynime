/* eslint-disable no-undef */
// What the worker does on its own, between visits: look for new episodes, and for a newer extension.
import { version } from "../../package.json"

import {
  cleanLibrary,
  latestEpisodes,
  type LatestEpisode,
  type Library,
  newEpisodes
} from "./logic/episodes"
import { newerRelease } from "./logic/version"
import { openWeb } from "./web"

const EPISODES = "episodes"
const UPDATE = "update"
const RELEASES =
  "https://api.github.com/repos/Capy-Super/Capynime/releases?per_page=30"
const MAX_FRESH = 20

export interface Kept {
  library?: Library
  /** the viewer switched notices on */
  notify?: boolean
  seen?: Record<string, string>
  /** new episodes not opened yet, newest first */
  fresh?: LatestEpisode[]
  /** a newer extension than this one */
  update?: string | null
}
export const kept = () =>
  chrome.storage.local.get([
    "library",
    "notify",
    "seen",
    "fresh",
    "update"
  ]) as Promise<Kept>

async function badge(fresh: number, update: boolean) {
  await chrome.action.setBadgeBackgroundColor({ color: "#e50914" })
  await chrome.action.setBadgeText({
    text: fresh > 0 ? String(fresh) : update ? "↑" : ""
  })
}

/** `page`: the HTML of a path of the source, "" when it did not answer with a page */
type Page = (path: string) => Promise<string>
// the front page has the last ten; what is airing covers a computer that was off for days
const AIRING = "danh-sach/list-dang-chieu/"

export async function checkEpisodes(page: Page) {
  const { library, notify, seen = {}, fresh = [], update } = await kept()
  if (!notify || !library?.followed.length) return
  const front = latestEpisodes(await page(""))
  const latest = [
    ...front,
    ...latestEpisodes(await page(AIRING).catch(() => ""))
  ]
  if (!front.length) return // an error page: not a list without news
  const result = newEpisodes(seen, library.followed, latest)
  const unopened = [
    ...result.fresh,
    ...fresh.filter((old) => !result.fresh.some((item) => item.slug === old.slug))
  ].slice(0, MAX_FRESH)
  await chrome.storage.local.set({ seen: result.seen, fresh: unopened })
  if (!result.fresh.length) return
  await badge(unopened.length, Boolean(update))
  for (const { slug, title, episode } of result.fresh.slice(0, 5))
    chrome.notifications.create(`ep:${slug}`, {
      type: "basic",
      iconUrl: chrome.runtime.getURL("assets/icon-128.png"),
      title,
      message: `Vừa có tập ${episode}`
    })
}

async function checkUpdate() {
  const res = await fetch(RELEASES, { credentials: "omit" })
  if (!res.ok) return
  const update = newerRelease(await res.json(), version)
  await chrome.storage.local.set({ update })
  const { fresh = [] } = await kept()
  await badge(fresh.length, Boolean(update))
}

/** One title was opened, or (without a slug) the viewer has looked at the list: the number goes */
export async function opened(slug?: string) {
  const { fresh = [], update } = await kept()
  const left = slug ? fresh.filter((item) => item.slug !== slug) : fresh
  await chrome.storage.local.set({ fresh: left })
  await badge(slug ? left.length : 0, Boolean(update))
}

export const setLibrary = (library: unknown) =>
  chrome.storage.local.set({ library: cleanLibrary(library) })

export async function setNotify(on: boolean) {
  // from here on: what is already out is noted down by the first look, not announced
  await chrome.storage.local.set({ notify: on, ...(on ? {} : { seen: {}, fresh: [] }) })
  if (on)
    await chrome.alarms.create(EPISODES, { delayInMinutes: 0.5, periodInMinutes: 30 })
  else {
    await chrome.alarms.clear(EPISODES)
    const { update } = await kept()
    await badge(0, Boolean(update))
  }
}

export function startFollowing(page: Page) {
  chrome.alarms.onAlarm.addListener(({ name }) => {
    const job = name === EPISODES ? checkEpisodes(page) : checkUpdate()
    // offline, or the source is asking for its check: the next round tries again
    job.catch((error) => console.warn("[Capynime]", name, error))
  })
  chrome.notifications.onClicked.addListener((id) => {
    const slug = id.replace(/^ep:/, "")
    chrome.notifications.clear(id)
    void opened(slug)
    void openWeb({ slug })
  })
  void chrome.alarms.get(UPDATE).then((alarm) => {
    if (!alarm)
      void chrome.alarms.create(UPDATE, { delayInMinutes: 2, periodInMinutes: 1440 })
  })
  // an update that came true: the note about it goes
  chrome.runtime.onInstalled.addListener(() => {
    void chrome.storage.local.set({ update: null })
  })
}
