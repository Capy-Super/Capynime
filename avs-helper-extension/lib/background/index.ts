/* eslint-disable no-undef */
import allowlist from "../../allowlist.yaml"
import defaultReferrers from "../../map-referer.json"
import type { Message, Reply } from "../messages"

import {
  installRules,
  refererRules,
  validReferrers
} from "./logic/install-referers"
import { abortRequest, sendRequest } from "./logic/request"

const install = (referrers: Record<string, string>) =>
  installRules(refererRules(referrers, allowlist.hosts, chrome.runtime.id))

// The map the web last set wins over the bundled one: Chrome stops this worker after ~30 s idle, and the source may
// have moved since the build. Usually the rules are in place already and this writes nothing.
// eslint-disable-next-line functional/no-let
let ready: Promise<unknown> = chrome.storage.local
  .get("referrers")
  .then(({ referrers }) =>
    install({ ...defaultReferrers, ...validReferrers(referrers) })
  )
  .catch((error) => console.warn("[AVS Helper] Referer rules", error))

async function answer(message: Message): Promise<Reply> {
  if (message.type === "abort") {
    abortRequest(message.signalId)
    return { ok: true }
  }
  if (message.type === "referrers") {
    const referrers = { ...defaultReferrers, ...validReferrers(message.referrers) }
    const done = ready.then(() => install(referrers))
    // requests that come meanwhile wait for the new host too
    ready = done.catch(() => undefined)
    await done
    await chrome.storage.local.set({ referrers })
    return { ok: true }
  }
  await ready
  return { ok: true, res: await sendRequest(message.request) }
}

chrome.runtime.onMessage.addListener(
  (message: Message, _sender, reply: (value: Reply) => void) => {
    answer(message).then(reply, (error) =>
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

/** The web this extension is for: the first public site of allowlist.yaml */
const WEB = `https://${allowlist.hosts.find(
  (host: string) => host !== "localhost" && host !== "127.0.0.1"
)}/`

chrome.action.onClicked.addListener(async () => {
  const [open] = await chrome.tabs.query({ url: `${WEB}*` })
  if (open?.id === undefined) return void chrome.tabs.create({ url: WEB })
  await chrome.tabs.update(open.id, { active: true })
  await chrome.windows.update(open.windowId, { focused: true })
})
