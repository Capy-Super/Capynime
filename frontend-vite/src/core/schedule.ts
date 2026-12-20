import type { ScheduleDay } from "@/core/anime-api";

/** Time left until `at`: "Còn 4 giờ 12 phút", "Còn 2 ngày 3 giờ", or null once it has aired / is unknown */
export function untilAir(at: number | undefined, now = Date.now()): string | null {
  if (at === undefined || at <= now) return null;
  const minutes = Math.ceil((at - now) / 60_000);
  const days = Math.floor(minutes / 1440);
  const hours = Math.floor((minutes % 1440) / 60);
  if (days > 0) return `Còn ${days} ngày${hours ? ` ${hours} giờ` : ""}`;
  if (hours > 0) return `Còn ${hours} giờ ${minutes % 60} phút`;
  return `Còn ${minutes} phút`;
}

/** When the next episode of a title airs, from the week's schedule; undefined when it is not in there */
export function nextAiring(days: ScheduleDay[], slug: string, now = Date.now()): number | undefined {
  const times = days
    .flatMap((day) => day.items)
    .filter((item) => item.anime.slug === slug && item.at !== undefined && item.at > now)
    .map((item) => item.at as number);
  return times.length > 0 ? Math.min(...times) : undefined;
}
