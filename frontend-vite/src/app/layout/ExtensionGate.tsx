import { transport } from "@/platform/transport";
import { Download, X } from "lucide-react";
import { useState } from "react";

import { type Device, deviceOf } from "@/app/layout/device";

/** Older builds lose the source Referer when Chrome restarts them and hand any site's cookies to the page */
export const MIN_EXTENSION_VERSION = "1.0.48";
// published by .github/workflows/extension-release.yml; GitHub searches release titles ("Capynime Extension x.y.z"),
// not tags
const RELEASES = "https://github.com/CodeForFee/anime-cinema-vite/releases";
const DOWNLOAD_URL = `${RELEASES}?q=Capynime+Extension&expanded=true`;
// the repo's latest release is always the Android app's
const APK_URL = `${RELEASES}/latest`;

/** true when `version` (x.y.z) is older than `min`; anything unparsable counts as current */
export function isOutdated(version: string, min = MIN_EXTENSION_VERSION) {
  const parse = (value: string) => value.split(".").map(Number);
  const have = parse(version);
  const need = parse(min);
  if (have.some(Number.isNaN)) return false;
  for (let i = 0; i < need.length; i++) {
    const diff = (have[i] ?? 0) - need[i];
    if (diff !== 0) return diff < 0;
  }
  return false;
}

function UpdateBanner({ version }: { version: string }) {
  const [open, setOpen] = useState(true);
  if (!open) return null;
  return (
    <div
      role="status"
      className="flex items-center justify-center gap-3 bg-amber-500/15 px-4 py-2 text-sm text-amber-200"
    >
      <span>
        Extension Capynime {version} đã cũ. Tải bản {MIN_EXTENSION_VERSION},
        giải nén đè lên thư mục cũ rồi bấm tải lại (↻) ở trang tiện ích của
        trình duyệt để hết lỗi khi tải lại trang phim.
      </span>
      <a
        href={DOWNLOAD_URL}
        target="_blank"
        rel="noreferrer"
        className="inline-flex items-center gap-1 font-semibold underline underline-offset-2"
      >
        <Download aria-hidden className="h-4 w-4" />
        Tải bản mới
      </a>
      <button
        type="button"
        onClick={() => setOpen(false)}
        aria-label="Ẩn thông báo cập nhật"
        className="rounded p-1 hover:bg-white/10"
      >
        <X aria-hidden className="h-4 w-4" />
      </button>
    </div>
  );
}

/**
 * Every request of this app goes through the Capynime extension (see src/core/source/transport.ts).
 * The extension stamps data-http-version on <html> at document_start; without it nothing can load, and an old
 * one still works but gets a banner. Inside the Android app the native transport stands in for it ("native"),
 * so this gate is always open there.
 */
export function ExtensionGate({ children }: { children: React.ReactNode }) {
  const version = transport.version;
  if (version)
    return (
      <>
        {version !== "native" && isOutdated(version) && (
          <UpdateBanner version={version} />
        )}
        {children}
      </>
    );

  return <InstallPage device={deviceOf(navigator.userAgent, navigator.maxTouchPoints)} />;
}

const BUTTON =
  "inline-flex h-11 items-center gap-2 rounded-full px-6 text-sm font-semibold";

/** Instead of the app while nothing can reach the source: how to get it running on this device */
export function InstallPage({ device }: { device: Device }) {
  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col items-center justify-center gap-5 px-6 text-center">
      <img
        src="/logo.webp"
        alt=""
        width={88}
        height={88}
        className="rounded-2xl"
      />
      {device === "android" && (
        <>
          <h1 className="text-2xl font-bold text-white">
            Xem trên điện thoại bằng app Capynime
          </h1>
          <p className="text-sm leading-relaxed text-gray-400">
            Trình duyệt trên điện thoại không chạy được bản web. App Android
            xem được ngay, không cần cài gì thêm.
          </p>
          <a
            href={APK_URL}
            className={`${BUTTON} bg-primaryRed text-white hover:bg-red-600`}
          >
            <Download aria-hidden className="h-4 w-4" />
            Tải app Android (.apk)
          </a>
          <p className="text-xs text-gray-500">
            Nếu máy hỏi, cho phép trình duyệt cài ứng dụng từ nguồn này.
          </p>
        </>
      )}
      {device === "ios" && (
        <>
          <h1 className="text-2xl font-bold text-white">
            Capynime chưa hỗ trợ iPhone và iPad
          </h1>
          <p className="text-sm leading-relaxed text-gray-400">
            Hãy mở trang này bằng Chrome hoặc Edge trên máy tính, hoặc dùng app
            trên điện thoại Android.
          </p>
        </>
      )}
      {device === "desktop" && (
        <>
          <h1 className="text-2xl font-bold text-white">
            Cài extension Capynime để xem
          </h1>
          <p className="text-sm leading-relaxed text-gray-400">
            Phim được lấy và phát thẳng từ trình duyệt của bạn, nên trang cần
            extension này để chạy. Dùng Chrome hoặc Edge 116 trở lên, chỉ cài
            một lần.
          </p>
          <a
            href={DOWNLOAD_URL}
            target="_blank"
            rel="noreferrer"
            className={`${BUTTON} bg-white/10 text-white hover:bg-white/20`}
          >
            <Download aria-hidden className="h-4 w-4" />
            Tải extension (.zip)
          </a>
          <ol className="space-y-2 text-left text-sm text-gray-300">
            <li>1. Giải nén file vừa tải vào một thư mục cố định.</li>
            <li>
              2. Mở{" "}
              <code className="rounded bg-white/10 px-1.5 py-0.5">
                chrome://extensions
              </code>{" "}
              và bật Developer mode (Chế độ dành cho nhà phát triển).
            </li>
            <li>3. Bấm “Load unpacked”, chọn thư mục vừa giải nén.</li>
            <li>4. Tải lại trang này.</li>
          </ol>
          <button
            type="button"
            onClick={() => location.reload()}
            className={`${BUTTON} bg-primaryRed text-white hover:bg-red-600`}
          >
            Tôi đã cài, tải lại
          </button>
        </>
      )}
    </main>
  );
}
