export type Device = "android" | "ios" | "desktop";

/** What the viewer is on, for the install page: browser extensions exist on computers only */
export function deviceOf(userAgent: string, touchPoints = 0): Device {
  if (/android/i.test(userAgent)) return "android";
  // an iPad says it is a Mac, but a Mac has no touch screen
  if (
    /iphone|ipad|ipod/i.test(userAgent) ||
    (/macintosh/i.test(userAgent) && touchPoints > 1)
  )
    return "ios";
  return "desktop";
}
