import { Bell, BellRing } from "lucide-react";

import { useHistoryStore } from "@/core/stores/history";
import { haptic } from "@/platform/haptics";

/** "Nhắc tôi" on a title that has no episode yet */
export function ReminderButton({
  anime,
  className,
}: {
  anime: { slug: string; title: string; poster: string };
  className?: string;
}) {
  const on = useHistoryStore((s) =>
    s.reminders.some((item) => item.slug === anime.slug),
  );
  const toggle = useHistoryStore((s) => s.toggleReminder);
  const Icon = on ? BellRing : Bell;
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={() => {
        haptic();
        toggle(anime);
      }}
      className={className}
    >
      <Icon aria-hidden className="h-4 w-4" />
      {on ? "Sẽ nhắc bạn" : "Nhắc tôi"}
    </button>
  );
}
