// generate stub index.html files for dev entry
import { execSync } from "child_process"

import chokidar from "chokidar"
import fs from "fs-extra"
import Yaml from "yaml"

import { staticRules } from "../../lib/background/logic/static-rules"

import { CINEMA_ENABLED, isDev, r } from "./utils"

function writeManifest() {
  execSync("npx tsx ./scripts/manifest.ts", { stdio: "inherit" })
}

fs.ensureDirSync(r("extension"))
fs.copySync(r("../lib/assets"), r("extension/assets"))
// travels with every copy, as the licence asks
fs.copySync(r("../LICENSE"), r("extension/LICENSE"))
// one source for the web, the Android app and the extension
fs.copySync(r("../../frontend-vite/public/player-bridge.js"), r("extension/assets/player-bridge.js"))
// built by frontend-vite/scripts/build-enhance.mjs (pnpm build in frontend-vite)
if (CINEMA_ENABLED)
  fs.copySync(r("../../frontend-vite/public/player-enhance.js"), r("extension/assets/player-enhance.js"))
// the fixed declarativeNetRequest rules, declared in the manifest
fs.writeJsonSync(
  r("extension/rules.json"),
  staticRules(Yaml.parse(fs.readFileSync(r("../allowlist.yaml"), "utf8")).hosts),
  { spaces: 2 }
)
writeManifest()

if (isDev) {
  chokidar.watch([r("src/manifest.ts"), r("package.json")])
    .on("change", () => {
      writeManifest()
    })
}
