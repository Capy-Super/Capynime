import { MonitorDown } from "lucide-react";
import { useSyncExternalStore } from "react";

import { canInstall, install, subscribeInstall } from "@/platform/install-prompt";
import { transport } from "@/platform/transport";
import { CopyReport } from "@/shared/ui/CopyReport";

/** Versions, installing the web as an app, and what to send when something is wrong */
export function AboutSection() {
  const installable = useSyncExternalStore(subscribeInstall, canInstall);
  return (
    <section className="glass-card space-y-3 rounded-3xl p-5">
      <h2 className="text-sm font-semibold text-gray-400">Ứng dụng</h2>
      <p className="text-sm text-gray-300">
        Capynime {__APP_VERSION__}
        {transport.version &&
          transport.version !== "native" &&
          ` · extension ${transport.version}`}
      </p>
      <div className="flex flex-wrap items-center gap-4">
        {installable && (
          <button
            type="button"
            onClick={() => void install()}
            className="glass-pill inline-flex h-10 items-center gap-2 rounded-full px-5 text-sm font-semibold text-white transition active:scale-95"
          >
            <MonitorDown aria-hidden className="h-4 w-4" />
            Cài Capynime như ứng dụng
          </button>
        )}
        <CopyReport problem="người xem gửi từ Cài đặt" />
      </div>
    </section>
  );
}
