// What the content script asks the worker, over chrome.runtime.sendMessage, and what comes back.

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

export type Message =
  | { type: "request"; request: RequestOption }
  | { type: "abort"; signalId: string }
  | { type: "referrers"; referrers: Record<string, string> }

export type Reply =
  | { ok: true; res?: RequestResponse }
  | { ok: false; error: { name: string; message: string } }
