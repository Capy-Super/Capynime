# AVS Helper

Browser extension (Chrome/Edge, Manifest V3) that `../frontend-vite` needs. Fork of
[anime-vsub/extension-animevsub-helper](https://github.com/anime-vsub/extension-animevsub-helper) v1.0.46 (MIT, see LICENSE).

## Build and load

```sh
pnpm i
pnpm --filter ./manifest-v3 build
```

Then open `edge://extensions` (or `chrome://extensions`), enable Developer mode, "Load unpacked" and pick
`manifest-v3/extension`. Rebuild and press reload there after any change.

## Configure

- `allowlist.yaml` — hosts allowed to use the bridge. Add the production host of the web here.
- `map-referer.json`: URL tag -> Referer sent until the web names the source's current host. Keep it equal to `current`
  in `../frontend-vite/src/core/source/hosts.json`.

## What it does

- Pages on an allowlisted host dispatch `http:request` DOM events; the background worker performs the fetch (no CORS,
  the viewer's own session) and answers with `http:response`. It only fetches the source and its official short link,
  and never hands cookies to the page.
- Two `declarativeNetRequest` rules per URL tag set the source Referer: `#animevsub-vsub` on the worker's own requests,
  `#animevsub-vsub_extra` on what an allowlisted page loads itself (images, segments, the player frame). They are
  replaced in one call, and only when the host changed (`lib/background/logic/install-referers.ts`).
- The fixed rules (ads of the player, Google avatars) are a file the manifest declares, written by `scripts/prepare.ts`
  from `lib/background/logic/static-rules.ts`.
- The toolbar icon opens the web.

## Changed from upstream

- Allowlist reduced to `localhost` / `127.0.0.1`; referer map reduced to the one tag the web uses.
- Removed the page-callable `browser.tabs` passthrough and the `activeTab` / `scripting` permissions.
- Removed the `<all_urls>` content scripts (`inject.ts`, `inject2.ts`) that rewrote the source site into the upstream app.
- Manifest V2 / Firefox build and the npm client package dropped (the web uses `client-ext-animevsub-helper` from npm).

Do not enable this together with the original AnimeVsub Helper: both answer the same events on localhost.
