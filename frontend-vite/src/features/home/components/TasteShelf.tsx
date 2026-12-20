import { Sparkles } from "lucide-react";

import { tasteShelf, topGenres } from "@/core/library/taste";
import { useMenuQuery } from "@/core/queries";
import { useHistoryStore } from "@/core/stores/history";
import { LazyShelf } from "@/features/browse";

/** "Vì bạn hay xem …": the list of the genre that comes up most in what the viewer saved and watched */
export function TasteShelf() {
  const favorites = useHistoryStore((s) => s.favorites);
  const history = useHistoryStore((s) => s.history);
  const { data: menu = [] } = useMenuQuery();
  const list = tasteShelf(topGenres(favorites, history), menu);
  if (!list) return null;
  return (
    <LazyShelf
      title={`Vì bạn hay xem ${list.label}`}
      icon={Sparkles}
      path={list.path}
      seeMore={{ path: list.path }}
    />
  );
}
