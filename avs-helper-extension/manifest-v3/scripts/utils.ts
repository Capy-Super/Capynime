import { resolve } from "path"

import { bgCyan, black } from "kolorist"

export const port = parseInt(process.env.PORT || "") || 3303
export const r = (...args: string[]) => resolve(__dirname, "..", ...args)
/**
 * The player's picture and sound enhancers ("CapyCinema"). Off together with CINEMA_ENABLED in
 * frontend-vite/src/features/player/engines/enhance/model.ts: 120 KB less to run in every player frame.
 */
export const CINEMA_ENABLED = false
/**
 * The worker's file, without extension. Named after the version: Chrome keeps the script of an unpacked extension whose
 * files were replaced while the browser was closed, and would run the old worker against the new content script.
 */
export const workerFile = (version: string) => `background/worker-${version}`
export const isDev = process.env.NODE_ENV !== "production"
export const isWin = process.platform === "win32"

export function log(name: string, message: string) {
  console.log(black(bgCyan(` ${name} `)), message)
}
