import { isNativeApp } from "@/platform/transport";

/** Where a shared link opens: this site, or the public one from inside the Android app (its own address is local) */
export const PUBLIC_WEB = isNativeApp
  ? "https://anime-cinema-vite.vercel.app"
  : location.origin;
