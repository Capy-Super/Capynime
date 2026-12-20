/* eslint-disable no-undef */
// The bridge on the web's pages: DOM events from the page (npm client-ext-animevsub-helper) to the worker and back.
import { version } from "../../package.json"
import type { AppMessage, Message, Reply, RequestOption } from "../messages"

/** Asks the worker; always answers, also when this page outlived the extension it was opened with */
async function ask(message: Message): Promise<Reply> {
  try {
    const reply: Reply | undefined = await chrome.runtime.sendMessage(message)
    // eslint-disable-next-line functional/no-throw-statement
    if (!reply) throw new Error("Extension Capynime không trả lời")
    return reply
  } catch (error) {
    const stale = !chrome.runtime?.id
    return {
      ok: false,
      error: {
        name: "BridgeError",
        message: stale
          ? "Extension Capynime vừa được cập nhật, hãy tải lại trang"
          : (error as Error)?.message || String(error)
      }
    }
  }
}

const listen = <T>(name: string, handler: (detail: T) => void) =>
  document.addEventListener(name, (event) =>
    handler((event as CustomEvent<T>).detail)
  )
const emit = (name: string, detail: unknown) =>
  document.dispatchEvent(new CustomEvent(name, { detail }))

// requests on their way; the web aborts every request once it is over, and only a running one concerns the worker
const running = new Set<string>()

listen<{ id: string; req: RequestOption }>(
  "http:request",
  async ({ id, req }) => {
    const signalId = typeof req.signalId === "string" ? req.signalId : undefined
    if (signalId) running.add(signalId)
    const reply = await ask({ type: "request", request: req })
    if (signalId) running.delete(signalId)
    emit(
      "http:response",
      reply.ok
        ? { id, ok: true, res: reply.res }
        : { id, ok: false, res: reply.error }
    )
  }
)

listen<{ signalId: string }>("http:aborted", ({ signalId }) => {
  if (running.has(signalId)) void ask({ type: "abort", signalId })
})

listen<{ id: string; referrers: Record<string, string> }>(
  "set:referrers",
  async ({ id, referrers }) => {
    const reply = await ask({ type: "referrers", referrers })
    if (!reply.ok) console.warn("[Capynime] set:referrers", reply.error)
    // the page waits for this before it asks the source anything: it comes even when the worker failed
    emit("res:set:referrers", { id })
  }
)

// the web's own questions (frontend-vite/src/platform/extension.ts); anything else is not passed on
const APP_TYPES = new Set(["library", "popup", "notify"])
listen<{ id: string; message: AppMessage }>(
  "capy:ask",
  async ({ id, message }) => {
    if (!APP_TYPES.has(message?.type)) return
    emit("capy:answer", { id, reply: await ask(message) })
  }
)

Object.assign(document.documentElement.dataset, {
  capyApp: "1",
  httpVersion: version,
  httpAllow: "true",
  tabsApi: "false",
  customReferer: "true"
})
