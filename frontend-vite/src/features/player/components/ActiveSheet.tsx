import type { Episode } from "@/core/types/anime";
import { EnhanceSheet } from "@/features/player/components/EnhanceSheet";
import { PlaybackToggles } from "@/features/player/components/PlaybackToggles";
import {
  EpisodeSheet,
  QualitySheet,
} from "@/features/player/components/PlayerSheets";
import { SpeedSheet } from "@/features/player/components/SpeedSheet";
import { CINEMA_ENABLED } from "@/features/player/engines/enhance/model";
import type { EnhanceView } from "@/features/player/hooks/use-enhance";
import type { useQuality } from "@/features/player/hooks/use-quality";

export type SheetKind = "speed" | "episodes" | "quality" | "enhance";

/** The one menu that is open over the player, if any */
export function ActiveSheet({
  kind,
  anchorX,
  onClose,
  rate,
  onRate,
  quality,
  enhance,
  episodes,
  currentEpisodeId,
  onSelectEpisode,
}: {
  kind: SheetKind | null;
  anchorX: number;
  onClose: () => void;
  /** missing until the player plays */
  rate?: number;
  onRate: (rate: number) => void;
  quality: ReturnType<typeof useQuality>;
  enhance: EnhanceView;
  episodes?: Episode[];
  currentEpisodeId?: string;
  onSelectEpisode?: (episode: Episode) => void;
}) {
  if (kind === "speed" && rate !== undefined)
    return (
      <SpeedSheet
        anchorX={anchorX}
        rate={rate}
        onSelect={onRate}
        footer={<PlaybackToggles />}
        onClose={onClose}
      />
    );
  if (kind === "quality" && quality.levels)
    return (
      <QualitySheet
        anchorX={anchorX}
        levels={quality.levels}
        pref={quality.pref}
        onSelect={quality.choose}
        onClose={onClose}
      />
    );
  if (CINEMA_ENABLED && kind === "enhance")
    return <EnhanceSheet view={enhance} anchorX={anchorX} onClose={onClose} />;
  if (kind === "episodes" && episodes && onSelectEpisode)
    return (
      <EpisodeSheet
        anchorX={anchorX}
        episodes={episodes}
        currentId={currentEpisodeId}
        onSelect={onSelectEpisode}
        onClose={onClose}
      />
    );
  return null;
}
