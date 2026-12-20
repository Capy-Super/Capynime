/* eslint-disable no-undef */
import allowlist from "../../allowlist.yaml"
import defaultReferrers from "../../map-referer.json"
import { version } from "../../package.json"
import type { Message, PopupState, Reply, SourceState } from "../messages"

import {
  kept,
  opened,
  setLibrary,
  setNotify,
  startFollowing
} from "./follow"
import {
  installRules,
  refererRules,
  validReferrers
} from "./logic/install-referers"
import { abortRequest, sendRequest } from "./logic/request"
import { openWeb } from "./web"

const TAG = "#animevsub-vsub"

const install = (referrers: Record<string, string>) =>
  installRules(refererRules(referrers, allowlist.hosts, chrome.runtime.id))

const referrersNow = async (): Promise<Record<string, string>> => ({
  ...defaultReferrers,
  ...validReferrers((await chrome.storage.local.get("referrers")).referrers)
})

// The map the web last set wins over the bundled one: Chrome stops this worker after ~30 s idle, and the source may
// have moved since the build. Usually the rules are in place already and this writes nothing.
// eslint-disable-next-line functional/no-let
let ready: Promise<unknown> = referrersNow()
  .then(install)
  .catch((error) => console.warn("[Capynime] Referer rules", error))

/** A page of the source, as the worker itself asks for it */
async function page(path = "") {
  await ready
  const origin = (await referrersNow())[TAG]
  return sendRequest({ url: `${origin}${path}${TAG}`, timeout: 20_000 })
}

async function sourceState(): Promise<SourceState> {
  const host = new URL((await referrersNow())[TAG]).hostname
  try {
    const { status, url } = await page()
    return {
      host: new URL(url).hostname,
      state: status === 200 ? "ok" : status === 403 ? "verify" : "down"
    }
  } catch {
    return { host, state: "down" }
  }
}

async function popupState(): Promise<PopupState> {
  const { library, notify = false, fresh = [], update = null } = await kept()
  return { version, notify, fresh, update, watching: library?.watching ?? [] }
}

/** Only the web and the popup may ask for anything but opening a page (the button on the source's pages does that) */
const isOurs = (sender: chrome.runtime.MessageSender) => {
  if (!sender.url) return false
  const { protocol, hostname } = new URL(sender.url)
  return (
    (protocol === "chrome-extension:" && hostname === chrome.runtime.id) ||
    allowlist.hosts.includes(hostname)
  )
}

async function answer(
  message: Message,
  sender: chrome.runtime.MessageSender
): Promise<Reply> {
  if (message.type === "open") {
    if (message.slug) await opened(message.slug)
    await openWeb(message)
    return { ok: true }
  }
  if (!isOurs(sender))
    // eslint-disable-next-line functional/no-throw-statement
    throw new Error("Trang này không được dùng extension Capynime")
  switch (message.type) {
    case "abort":
      abortRequest(message.signalId)
      return { ok: true }
    case "referrers": {
      const referrers = {
        ...defaultReferrers,
        ...validReferrers(message.referrers)
      }
      const done = ready.then(() => install(referrers))
      // requests that come meanwhile wait for the new host too
      ready = done.catch(() => undefined)
      await done
      await chrome.storage.local.set({ referrers })
      return { ok: true }
    }
    case "request":
      await ready
      return { ok: true, res: await sendRequest(message.request) }
    case "library":
      await setLibrary(message.library)
      return { ok: true }
    case "popup":
      return { ok: true, res: await popupState() }
    case "seen":
      await opened()
      return { ok: true }
    case "source":
      return { ok: true, res: await sourceState() }
    case "notify":
      await setNotify(message.on === true)
      return { ok: true }
  }
}

chrome.runtime.onMessage.addListener(
  (message: Message, sender, reply: (value: Reply) => void) => {
    answer(message, sender).then(reply, (error) =>
      reply({
        ok: false,
        error: {
          name: error?.name || "Error",
          message: error?.message || String(error)
        }
      })
    )
    return true // the reply comes later
  }
)

startFollowing(async (path) => {
  const { status, data } = await page(path)
  return status === 200 ? data : ""
})

// "capy <tên phim>" in the address bar, and the selected text of any page
chrome.omnibox.setDefaultSuggestion({
  description: "Tìm “%s” trên Capynime"
})
chrome.omnibox.onInputEntered.addListener((query) => void openWeb({ query }))
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.removeAll(() =>
    chrome.contextMenus.create({
      id: "search",
      title: "Tìm “%s” trên Capynime",
      contexts: ["selection"],
      documentUrlPatterns: ["http://*/*", "https://*/*"]
    })
  )
})
chrome.contextMenus.onClicked.addListener(({ selectionText }) => {
  if (selectionText) void openWeb({ query: selectionText })
})
