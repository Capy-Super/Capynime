import type { RequestOption, RequestResponse } from "../../messages"

import { isAllowedUrl, isSourceHost } from "./source-host"

/** Upper bound for one request, whatever the page asks: a dead host must not keep the worker busy */
const MAX_TIMEOUT = 60_000

const running = new Map<string, AbortController>()

export const abortRequest = (signalId: string) =>
  running.get(signalId)?.abort()

function toBody(data: RequestOption["data"]) {
  if (!data || typeof data === "string") return data || undefined
  const form = new FormData()
  Object.entries(data).forEach(([key, value]) =>
    form.append(key, String(value))
  )
  return form
}

/** Fetches for the page: no CORS, and the viewer's own session on the source (the browser adds its cookies) */
export async function sendRequest({
  url,
  headers,
  signalId,
  method,
  data,
  timeout
}: RequestOption): Promise<RequestResponse> {
  if (!isAllowedUrl(url))
    // eslint-disable-next-line functional/no-throw-statement
    throw new Error("Extension Capynime chỉ gọi được AnimeVietsub")

  const controller = new AbortController()
  if (signalId === true) controller.abort()
  else if (signalId) running.set(signalId, controller)

  const limit =
    typeof timeout === "number" && timeout > 0
      ? Math.min(timeout, MAX_TIMEOUT)
      : MAX_TIMEOUT
  try {
    const res = await fetch(url, {
      method,
      headers,
      body: toBody(data),
      credentials: "include",
      signal: AbortSignal.any([AbortSignal.timeout(limit), controller.signal])
    })
    // the official link leads to the source; anywhere else is not for the page to read
    if (!isSourceHost(res.url))
      // eslint-disable-next-line functional/no-throw-statement
      throw new Error("Nguồn chuyển hướng ra ngoài AnimeVietsub")
    return {
      headers: Object.fromEntries([...res.headers]),
      data: await res.text(),
      url: res.url,
      status: res.status
    }
  } finally {
    if (typeof signalId === "string") running.delete(signalId)
  }
}
