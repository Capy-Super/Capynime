import { cn } from "@/shared/lib/utils";

/** A labelled on/off switch, the whole row being the button */
export function Toggle({
  label,
  hint,
  on,
  onChange,
}: {
  label: string;
  hint?: string;
  on: boolean;
  onChange: (on: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      onClick={() => onChange(!on)}
      className="flex min-h-11 w-full items-center justify-between gap-3 text-left text-sm text-white"
    >
      <span>
        {label}
        {hint && <span className="block text-xs text-gray-400">{hint}</span>}
      </span>
      <span
        aria-hidden
        className={cn(
          "relative block h-6 w-10 shrink-0 rounded-full transition-colors",
          on ? "bg-primaryRed" : "bg-white/20",
        )}
      >
        <span
          className={cn(
            "absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform",
            on ? "translate-x-4" : "translate-x-0",
          )}
        />
      </span>
    </button>
  );
}
