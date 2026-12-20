import { HOST_CURL } from "@/core/source/hosts";
import { transport } from "@/platform/transport";

/** What helps to find a fault, as text for the viewer to send: no account, no history, no cookies */
export function faultReport(problem: string, at = location) {
  const search = new URLSearchParams(at.search);
  // the title and episode on screen, nothing else of the address
  const what = [search.get("slug"), search.get("ep")].filter(Boolean).join(" · tập ");
  return [
    `Capynime ${__APP_VERSION__} · extension ${transport.version || "không có"}`,
    `Lỗi: ${problem}`,
    `Trang: ${at.pathname}${what ? ` (${what})` : ""}`,
    `Nguồn: ${HOST_CURL} · mạng: ${navigator.onLine ? "có" : "mất"}`,
    `Trình duyệt: ${navigator.userAgent}`,
    `Lúc: ${new Date().toISOString()}`,
  ].join("\n");
}

/** "403", "Source request timed out" ... whatever a failed query threw */
export const faultOf = (error: unknown) => {
  const { status, message } = (error ?? {}) as { status?: number; message?: string };
  return [status && `HTTP ${status}`, message].filter(Boolean).join(" ") || "không rõ";
};
