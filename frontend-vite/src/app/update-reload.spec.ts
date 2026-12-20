import { expect, test, vi } from "vitest";

import { reloadIntoUpdate } from "@/app/update-reload";

const router = (pathname: string) => {
  let listener: (event: { toLocation: { pathname: string } }) => void = () => {};
  return {
    state: { location: { pathname } },
    subscribe: vi.fn((_event: "onResolved", next: typeof listener) => {
      listener = next;
      return vi.fn();
    }),
    go: (to: string) => listener({ toLocation: { pathname: to } }),
  };
};

test("a new deploy reloads at once anywhere but on the watch page", () => {
  const reload = vi.fn();
  reloadIntoUpdate(router("/explore"), reload);
  expect(reload).toHaveBeenCalledTimes(1);
});

test("an episode is never interrupted: the reload waits until the viewer leaves it", () => {
  const reload = vi.fn();
  const watching = router("/watch");
  reloadIntoUpdate(watching, reload);
  watching.go("/watch"); // the next episode
  expect(reload).not.toHaveBeenCalled();
  watching.go("/");
  expect(reload).toHaveBeenCalledTimes(1);
});
