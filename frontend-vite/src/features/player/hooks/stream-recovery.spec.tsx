import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, test, vi } from "vitest";

import { useAutoRetry } from "@/features/player/hooks/use-auto-retry";
import {
  NO_VIDEO_MS,
  type StreamProblem,
  useStreamHealth,
} from "@/features/player/hooks/use-stream-health";

type Health = Parameters<typeof useStreamHealth>[0];
const PLAYING = { currentTime: 1, duration: 9, paused: false, waiting: false, rate: 1, ended: false };
const FRAME: Health = { embedUrl: "https://cdn/p", attempt: 0, ready: true, state: null, error: null, asking: false };

let root: Root;
let problem: StreamProblem | null;
let fatal: boolean;
const retry = vi.fn();
function Probe({ health, episode, hopeless }: { health: Health; episode: string; hopeless?: boolean }) {
  problem = useStreamHealth(health);
  fatal = useAutoRetry(problem === "no-video" || problem === "error", episode, retry, hopeless);
  return null;
}
const show = (health: Partial<Health> = {}, episode = "ep1", hopeless = false) =>
  act(async () => root.render(<Probe health={{ ...FRAME, ...health }} episode={episode} hopeless={hopeless} />));
const wait = (ms: number) => act(async () => vi.advanceTimersByTimeAsync(ms));

beforeEach(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  vi.useFakeTimers();
  retry.mockReset();
  root = createRoot(document.createElement("div"));
});
afterEach(async () => {
  await act(async () => root.unmount());
  vi.useRealTimers();
});

test("a frame that answers but never shows a video is tried once more, then given up", async () => {
  await show();
  await wait(NO_VIDEO_MS - 100);
  expect(problem).toBeNull();
  await wait(200);
  expect(problem).toBe("no-video");
  expect(retry).toHaveBeenCalledTimes(1);
  // the retry: the same frame again, and again nothing
  await show({ attempt: 1 });
  expect(fatal).toBe(false);
  await wait(NO_VIDEO_MS + 100);
  expect(fatal).toBe(true);
  expect(retry).toHaveBeenCalledTimes(1);
});

test("the next episode gets its own automatic try", async () => {
  await show({ error: "jw-1" });
  expect(retry).toHaveBeenCalledTimes(1);
  expect(fatal).toBe(true);
  await show({ error: "jw-1" }, "ep2");
  expect(retry).toHaveBeenCalledTimes(2);
});

test("a playing video, or the player's own resume question, is no problem", async () => {
  await show({ state: PLAYING });
  await wait(NO_VIDEO_MS * 2);
  expect(problem).toBeNull();
  await show({ asking: true });
  await wait(NO_VIDEO_MS * 2);
  expect(problem).toBeNull();
  expect(retry).not.toHaveBeenCalled();
});

test("a source that wants its browser check is not asked again by itself", async () => {
  await show({ error: "x" }, "ep1", true);
  expect(retry).not.toHaveBeenCalled();
  expect(fatal).toBe(true);
});
