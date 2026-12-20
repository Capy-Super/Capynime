import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, test, vi } from "vitest";

import type { AnimeItem } from "@/core/types/anime";
import { type HeroSlides, useHeroSlides } from "@/features/home/hooks/use-hero-slides";

vi.mock("@/core/queries", () => ({ useEnrichedItem: (item?: AnimeItem) => item }));

const ITEMS = ["a", "b", "c"].map((slug) => ({ slug, title: slug, poster: "" }));
let hero: HeroSlides;
let root: Root;
let reduced = false;
const box = document.createElement("div");
function Probe() {
  hero = useHeroSlides(ITEMS);
  return (
    <section {...hero.holdProps}>
      <button type="button">x</button>
    </section>
  );
}
const wait = (ms: number) => act(async () => vi.advanceTimersByTimeAsync(ms));
const mount = () =>
  act(async () =>
    root.render(
      <QueryClientProvider client={new QueryClient()}>
        <Probe />
      </QueryClientProvider>,
    ),
  );

beforeEach(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  vi.useFakeTimers();
  reduced = false;
  vi.stubGlobal("matchMedia", () => ({ matches: reduced }));
  document.body.append(box);
  root = createRoot(box);
});
afterEach(async () => {
  await act(async () => root.unmount());
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

test("advances by itself, but not under the mouse", async () => {
  await mount();
  await wait(5_100);
  expect(hero.index).toBe(1);
  const over = (type: string) =>
    act(async () => {
      const event = new MouseEvent(type, { bubbles: true, relatedTarget: document.body });
      Object.defineProperty(event, "pointerType", { value: "mouse" });
      box.querySelector("section")?.dispatchEvent(event);
    });
  await over("pointerover");
  await wait(20_000);
  expect(hero.index).toBe(1);
  await over("pointerout");
  await wait(5_100);
  expect(hero.index).toBe(2);
});

test("stands still in a hidden tab: every slide asks the source for its details", async () => {
  vi.spyOn(document, "hidden", "get").mockReturnValue(true);
  await mount();
  await wait(30_000);
  expect(hero.index).toBe(0);
});

test("stands still for who asked for less motion", async () => {
  reduced = true;
  await mount();
  await wait(30_000);
  expect(hero.index).toBe(0);
});
