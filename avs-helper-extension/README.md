# Capynime extension

Browser extension (Chrome/Edge, Manifest V3) that the web in `../frontend-vite` runs on. MIT, see LICENSE.

## Build and load

```sh
pnpm i
pnpm build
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
- The toolbar popup (`lib/assets/popup.*`): search, what is being watched, new episodes, how the source is doing.
- New-episode notices, off until the viewer switches them on: every 30 minutes the worker reads the source's home page
  and compares it with the titles the web told it about (`lib/background/follow.ts`).
- Once a day it asks GitHub for a newer release of itself; an unpacked extension does not update on its own.
- `capy <name>` in the address bar and "Tìm trên Capynime" on selected text search the web; titles at the source get a
  "Mở trong Capynime" button.

No `key` in the manifest on purpose: it would fix the id (which `chrome.storage.sync` needs to work across computers),
but an unpacked extension updated in place to another id vanishes on "Reload" until the browser restarts.
