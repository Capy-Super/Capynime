import type { PlayerCommand, PlayerState } from "@/features/player/engines/iframe-bridge";

export const MIN_RATE = 0.25;
export const MAX_RATE = 3;

/** Kept on the 0.05 grid of the speed slider, so 1.1 + 0.05 reads 1.15 and not 1.1500000000000001 */
export const toRate = (rate: number) =>
  Math.round(Math.min(MAX_RATE, Math.max(MIN_RATE, rate)) * 20) / 20;

export type ShortcutAction =
  | { send: PlayerCommand; value?: number }
  | { seekBy: number }
  | { rate: number }
  | { call: "fullscreen" | "theater" | "next" | "skip" | "help" };

const SEEK = 10;

/** What a key does in the player, or null when it is not one of its keys */
export function shortcutFor(key: string, state: PlayerState): ShortcutAction | null {
  const volume = (delta: number): ShortcutAction => ({
    send: "volume",
    value: Math.round(Math.min(1, Math.max(0, (state.volume ?? 1) + delta)) * 100) / 100,
  });
  if (/^[0-9]$/.test(key))
    return state.duration > 0 ? { send: "seek", value: (state.duration * Number(key)) / 10 } : null;
  switch (key.toLowerCase()) {
    case " ":
    case "k":
      return { send: state.paused ? "play" : "pause" };
    case "arrowleft":
      return { seekBy: -SEEK };
    case "arrowright":
      return { seekBy: SEEK };
    case "arrowup":
      return volume(0.1);
    case "arrowdown":
      return volume(-0.1);
    case "m":
      return { send: "volume", value: state.volume ? 0 : 1 };
    case "<":
    case ",":
      return { rate: toRate(state.rate - 0.25) };
    case ">":
    case ".":
      return { rate: toRate(state.rate + 0.25) };
    case "f":
      return { call: "fullscreen" };
    case "t":
      return { call: "theater" };
    case "n":
      return { call: "next" };
    case "s":
      return { call: "skip" };
    case "?":
      return { call: "help" };
    default:
      return null;
  }
}

export const SHORTCUT_HELP: [keys: string, what: string][] = [
  ["Space / K", "Phát, tạm dừng"],
  ["← / →", "Lùi, tới 10 giây"],
  ["0 - 9", "Nhảy tới 0% - 90%"],
  ["↑ / ↓", "Âm lượng"],
  ["M", "Tắt tiếng"],
  ["< / >", "Chậm hơn, nhanh hơn"],
  ["Giữ chuột", "Xem 2x"],
  ["S", "Bỏ qua OP"],
  ["N", "Tập tiếp"],
  ["F", "Toàn màn hình"],
  ["T", "Chế độ rạp"],
  ["?", "Bảng này"],
];
