import fs from "fs-extra"
import type { Manifest } from "webextension-polyfill"
import Yaml from "yaml"

import type PkgType from "../package.json"
import { CINEMA_ENABLED, isDev, port, r, workerFile } from "../scripts/utils"

/** The app's own icon, drawn at each size by frontend-vite/scripts/icons.mjs */
const ICONS = Object.fromEntries(
  [16, 32, 48, 128].map((size) => [size, `./assets/icon-${size}.png`])
)

export async function getManifest() {
  const pkg = (await fs.readJSON(r("package.json"))) as typeof PkgType

  // update this file to update this manifest.json
  // can also be conditional based on your need
  const manifest: Manifest.WebExtensionManifest = {
    manifest_version: 3,
    name: pkg.displayName || pkg.name,
    version: pkg.version,
    description: pkg.description,
    // world: "MAIN" content scripts need 111, AbortSignal.any in the worker 116
    minimum_chrome_version: "116",
    background: {
      service_worker: `./dist/${workerFile(pkg.version)}.mjs`
    },
    icons: ICONS,
    action: {
      default_title: "Mở Capynime",
      default_icon: ICONS
    },
    permissions: ["declarativeNetRequest", "storage"],
    declarative_net_request: {
      rule_resources: [{ id: "fixed", enabled: true, path: "rules.json" }]
    },
    // every host: the source changes its domain every few weeks, and a pattern cannot say "animevietsub.*"
    host_permissions: ["*://*/*"],
    content_scripts: [
      {
        matches: Yaml.parse(await fs.readFile(r("../allowlist.yaml"), "utf8"))
          .hosts.map((host) => {
            return [`http://${host}/*`, `https://${host}/*`]
          })
          .flat(1),
        run_at: "document_start",
        js: ["./dist/contentScripts/index.global.js"]
      },
      {
        // Ad shield + remote control inside the source player page, and the picture/sound enhancers it drives
        // (player-enhance.js must come first: the bridge looks for window.__capyEnhance); inert unless the web
        // embedded it
        matches: ["https://*.googleapiscdn.com/player/*"],
        all_frames: true,
        run_at: "document_start",
        world: "MAIN",
        js: [
          ...(CINEMA_ENABLED ? ["./assets/player-enhance.js"] : []),
          "./assets/player-bridge.js"
        ]
      }
    ] as Manifest.WebExtensionManifest["content_scripts"],
    content_security_policy: {
      extension_pages: isDev
        ? `script-src 'self' http://localhost:${port}; object-src 'self' http://localhost:${port}`
        : "script-src 'self'; object-src 'self'"
    }
  }

  if (isDev) {
    // for content script, as browsers will cache them for each reload,
    // we use a background script to always inject the latest version
    // see src/background/contentScriptHMR.ts
    // delete manifest.content_scripts

    manifest.permissions?.push("webNavigation")
    // eslint-disable-next-line @typescript-eslint/no-non-null-assertion, @typescript-eslint/no-explicit-any
    ;(manifest.background as unknown as any)!.type = "module"
  }

  return manifest
}
