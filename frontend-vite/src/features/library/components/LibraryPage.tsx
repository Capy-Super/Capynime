import { Link, useLocation } from "@tanstack/react-router";
import { Settings } from "lucide-react";
import type { ReactNode } from "react";

import { LIBRARY_TABS } from "@/shared/lib/library-tabs";
import { cn } from "@/shared/lib/utils";
import { AmbientBackdrop } from "@/shared/ui/AmbientBackdrop";

/** "Của tôi": one frame for what is kept on this device, a tab per page (each keeps its own address) */
export function LibraryPage({
  poster,
  children,
}: {
  poster?: string;
  children: ReactNode;
}) {
  const pathname = useLocation({ select: (location) => location.pathname });
  return (
    <div className="mx-auto max-w-7xl space-y-5 px-4 pt-4 pb-6 md:space-y-7 md:px-8 md:py-10">
      <AmbientBackdrop src={poster} />
      <header className="flex items-center justify-between gap-4">
        <h1 className="font-display text-3xl font-bold tracking-tight text-white md:text-4xl">
          Của tôi
        </h1>
        <Link
          to="/settings"
          className="glass-pill flex h-9 shrink-0 items-center gap-2 rounded-full px-4 text-sm font-medium text-gray-300 hover:text-white"
        >
          <Settings aria-hidden className="h-4 w-4" />
          Cài đặt
        </Link>
      </header>
      <nav
        aria-label="Của tôi"
        className="no-scrollbar flex gap-2 overflow-x-auto"
      >
        {LIBRARY_TABS.map(({ to, label }) => (
          <Link
            key={to}
            to={to}
            replace
            aria-current={pathname === to ? "page" : undefined}
            className={cn(
              "flex h-9 shrink-0 items-center rounded-full border px-4 text-sm font-semibold transition-colors",
              pathname === to
                ? "border-white bg-white text-black"
                : "glass-pill text-gray-200 hover:text-white",
            )}
          >
            {label}
          </Link>
        ))}
      </nav>
      {children}
    </div>
  );
}
