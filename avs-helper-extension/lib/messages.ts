// What the content scripts and the popup ask the worker, over chrome.runtime.sendMessage, and what comes back.

export interface RequestOption {
  url: string
  method?: string
  headers?: Record<string, string>
  data?: Record<string, number | string | boolean> | string
  /** names this request in a later "abort"; `true`: the page aborted it before it was sent */
  signalId?: string | true
  /** ms; the web gives up on its own too, this ends the fetch in the worker */
  timeout?: number
}

export interface RequestResponse {
  headers: Record<string, string>
  data: string
  url: string
  status: number
}

/** "verify": the source wants its browser check passed, which only the viewer can do on its page */
export interface SourceState {
  host: string
  state: "ok" | "verify" | "down"
}

export interface PopupState {
  version: string
  notify: boolean
  fresh: { slug: string; title: string; episode: string }[]
  watching: { slug: string; title: string; ep: string; episode: string }[]
  update: string | null
}

/** What a page of the web may ask for besides requests, through "capy:ask" (contentScripts/index.ts) */
export type AppMessage =
  | { type: "library"; library: unknown }
  | { type: "popup" }
  | { type: "notify"; on: boolean }

export type Message =
  | AppMessage
  | { type: "request"; request: RequestOption }
  | { type: "abort"; signalId: string }
  | { type: "referrers"; referrers: Record<string, string> }
  | { type: "open"; slug?: string; ep?: string; query?: string }
  | { type: "seen" }
  | { type: "source" }

export type Reply =
  | { ok: true; res?: unknown }
  | { ok: false; error: { name: string; message: string } }
