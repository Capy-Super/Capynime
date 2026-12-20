import { expect, test } from "vitest";

import { faultOf, faultReport } from "@/platform/report";

test("a report names the title and the fault, and leaves the rest of the address out", () => {
  const at = { pathname: "/watch", search: "?slug=a-a1&ep=03&token=secret" } as Location;
  const text = faultReport(faultOf({ status: 403 }), at);
  expect(text).toContain("HTTP 403");
  expect(text).toContain("a-a1 · tập 03");
  expect(text).not.toContain("secret");
});

test("any thrown thing reads as something", () => {
  expect(faultOf(new Error("timed out"))).toBe("timed out");
  expect(faultOf(undefined)).toBe("không rõ");
});
