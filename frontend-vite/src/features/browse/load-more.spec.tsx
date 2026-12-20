import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, test, vi } from "vitest";

import { LoadMore } from "@/features/browse/components/LoadMore";

// an observer whose target is always on screen: it reports as soon as it watches, like a real one
class AlwaysVisible {
  constructor(private readonly report: (entries: { isIntersecting: boolean }[]) => void) {}
  observe() {
    this.report([{ isIntersecting: true }]);
  }
  disconnect() {}
}

let root: Root;
const box = document.createElement("div");
const fetchNextPage = vi.fn(async () => undefined);
const show = (list: Partial<Parameters<typeof LoadMore>[0]["list"]>) =>
  act(async () =>
    root.render(
      <LoadMore
        list={{ hasNextPage: true, isFetchingNextPage: false, isFetchNextPageError: false, fetchNextPage, ...list }}
      />,
    ),
  );

beforeEach(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  vi.stubGlobal("IntersectionObserver", AlwaysVisible);
  fetchNextPage.mockClear();
  root = createRoot(box);
});
afterEach(async () => {
  await act(async () => root.unmount());
  vi.unstubAllGlobals();
});

test("the next page loads by itself near the end", async () => {
  await show({});
  expect(fetchNextPage).toHaveBeenCalledTimes(1);
});

test("a page that failed is not asked again and again: the viewer decides", async () => {
  await show({ isFetchNextPageError: true });
  await show({ isFetchNextPageError: true, isFetchingNextPage: true });
  await show({ isFetchNextPageError: true });
  expect(fetchNextPage).not.toHaveBeenCalled();
  await act(async () => box.querySelector("button")?.click());
  expect(fetchNextPage).toHaveBeenCalledTimes(1);
});
