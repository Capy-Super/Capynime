import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";

import { type Device, deviceOf } from "@/app/layout/device";
import { InstallPage } from "@/app/layout/ExtensionGate";

const html = (device: Device) =>
  renderToStaticMarkup(<InstallPage device={device} />);

test("tells phones and computers apart, an iPad in its Mac disguise too", () => {
  expect(deviceOf("Mozilla/5.0 (Linux; Android 14; Pixel 8) Chrome/130")).toBe("android");
  expect(deviceOf("Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)")).toBe("ios");
  const mac = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Safari/605";
  expect(deviceOf(mac, 5)).toBe("ios");
  expect(deviceOf(mac, 0)).toBe("desktop");
  // a Windows laptop with a touch screen runs the extension fine
  expect(deviceOf("Mozilla/5.0 (Windows NT 10.0; Win64; x64)", 10)).toBe("desktop");
});

test("a phone is never sent to chrome://extensions", () => {
  expect(html("android")).toContain("releases/latest");
  expect(html("android")).not.toContain("chrome://extensions");
  expect(html("ios")).not.toContain("chrome://extensions");
  expect(html("desktop")).toContain("chrome://extensions");
});
