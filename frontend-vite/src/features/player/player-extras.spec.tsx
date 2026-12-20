import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import type { PlayerState } from "@/features/player/engines/iframe-bridge";
import { useHoldSpeed } from "@/features/player/hooks/use-hold-speed";
import { useSleepTimer } from "@/features/player/hooks/use-sleep-timer";
import { shortcutFor, toRate } from "@/features/player/model/shortcuts";
import { usePlayerStore } from "@/features/player/store";

const STATE: PlayerState = { currentTime: 10, duration: 1000, paused: false, waiting: false, rate: 1.25, volume: 0.5, ended: false };

describe("shortcuts", () => {
  test("digits jump by tenths, only once the length is known", () => {
    expect(shortcutFor("3", STATE)).toEqual({ send: "seek", value: 300 });
    expect(shortcutFor("3", { ...STATE, duration: 0 })).toBeNull();
  });
  test("speed keys step a quarter and stay in range; others keep their meaning", () => {
    expect(shortcutFor(">", STATE)).toEqual({ rate: 1.5 });
    expect(shortcutFor("<", { ...STATE, rate: 0.25 })).toEqual({ rate: 0.25 });
    expect(shortcutFor("N", STATE)).toEqual({ call: "next" });
    expect(shortcutFor("K", STATE)).toEqual({ send: "pause", value: undefined });
    expect(shortcutFor("ArrowUp", { ...STATE, volume: 0.95 })).toEqual({ send: "volume", value: 1 });
    expect(shortcutFor("x", STATE)).toBeNull();
  });
  test("speeds stay on the slider's grid", () => {
    expect(toRate(1.1 + 0.05)).toBe(1.15);
    expect(toRate(9)).toBe(3);
  });
});

let root: Root;
const box = document.createElement("div");
const send = vi.fn();
const pause = vi.fn();
let held = () => false;
function Hold({ state = STATE }: { state?: PlayerState }) {
  const hold = useHoldSpeed({ state, send });
  held = hold.held;
  return <section {...hold.holdProps} />;
}
function Sleep({ episode }: { episode: string }) {
  useSleepTimer(pause, episode);
  return null;
}
const render = (node: React.ReactNode) => act(async () => root.render(node));
const wait = (ms: number) => act(async () => vi.advanceTimersByTimeAsync(ms));
const pointer = (type: string, x = 0) =>
  act(async () => {
    box.querySelector("section")?.dispatchEvent(new MouseEvent(type, { bubbles: true, button: 0, clientX: x }));
  });

beforeEach(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  vi.useFakeTimers();
  send.mockReset();
  pause.mockReset();
  usePlayerStore.getState().setSleep(null);
  document.body.append(box);
  root = createRoot(box);
});
afterEach(async () => {
  await act(async () => root.unmount());
  vi.useRealTimers();
});

describe("hold for 2x", () => {
  test("doubles while held and goes back to the speed there was", async () => {
    await render(<Hold />);
    await pointer("pointerdown");
    await wait(500);
    expect(send.mock.calls).toEqual([["rate", 2]]);
    await pointer("pointerup");
    expect(send.mock.calls.at(-1)).toEqual(["rate", 1.25]);
    expect(held()).toBe(true);
  });
  test("a short press or a swipe is neither", async () => {
    await render(<Hold />);
    await pointer("pointerdown");
    await wait(200);
    await pointer("pointerup");
    await pointer("pointerdown");
    await pointer("pointermove", 40);
    await wait(1000);
    expect(send).not.toHaveBeenCalled();
    expect(held()).toBe(false);
  });
  test("leaving the page mid-hold does not leave the video at 2x", async () => {
    await render(<Hold />);
    await pointer("pointerdown");
    await wait(500);
    await render(null);
    expect(send.mock.calls.at(-1)).toEqual(["rate", 1.25]);
  });
});

describe("sleep timer", () => {
  test("pauses when the time is up, across episodes, once", async () => {
    await render(<Sleep episode="1" />);
    await act(async () => usePlayerStore.getState().setSleep(10));
    await wait(9 * 60_000);
    await render(<Sleep episode="2" />);
    expect(pause).not.toHaveBeenCalled();
    await wait(61_000);
    expect(pause).toHaveBeenCalledTimes(1);
    expect(usePlayerStore.getState().sleepMinutes).toBeNull();
  });
  test("after this episode is used up by the next one", async () => {
    await render(<Sleep episode="1" />);
    await act(async () => usePlayerStore.getState().setSleep("episode"));
    expect(usePlayerStore.getState().stopAfterEpisode).toBe(true);
    await render(<Sleep episode="2" />);
    expect(usePlayerStore.getState().stopAfterEpisode).toBe(false);
  });
});
