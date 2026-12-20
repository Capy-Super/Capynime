import { afterEach, expect, test, vi } from "vitest"

import { abortRequest, sendRequest } from "./request"

const HOME = "https://animevietsub.zone/"
const realFetch = globalThis.fetch
afterEach(() => {
  globalThis.fetch = realFetch
})
const stubFetch = (url: string) => {
  const fetch = vi.fn(async (_url: string, _init: RequestInit) => ({
    url,
    status: 200,
    headers: new Headers({ "content-type": "text/html" }),
    text: async () => "<html>"
  }))
  vi.stubGlobal("fetch", fetch)
  return fetch
}

test("answers the page without any cookie", async () => {
  stubFetch(HOME)
  expect(await sendRequest({ url: HOME })).toEqual({
    url: HOME,
    status: 200,
    data: "<html>",
    headers: { "content-type": "text/html" }
  })
})

test("a form goes out as a form, with the viewer's session", async () => {
  const fetch = stubFetch(HOME)
  await sendRequest({ url: HOME, method: "post", data: { id: 4, ok: true } })
  const init = fetch.mock.calls[0][1]
  expect(init.credentials).toBe("include")
  expect(Object.fromEntries(init.body as FormData)).toEqual({ id: "4", ok: "true" })
})

test("another site is neither asked nor read after a redirect", async () => {
  const fetch = stubFetch("https://evil.com/")
  await expect(sendRequest({ url: "https://evil.com/" })).rejects.toThrow()
  expect(fetch).not.toHaveBeenCalled()
  await expect(sendRequest({ url: HOME })).rejects.toThrow("chuyển hướng")
})

test("an abort ends the running fetch", async () => {
  vi.stubGlobal(
    "fetch",
    (_url: string, { signal }: RequestInit) =>
      new Promise((_resolve, reject) =>
        signal?.addEventListener("abort", () => reject(new Error("aborted")))
      )
  )
  const pending = sendRequest({ url: HOME, signalId: "s1" })
  abortRequest("s1")
  await expect(pending).rejects.toThrow("aborted")
})
