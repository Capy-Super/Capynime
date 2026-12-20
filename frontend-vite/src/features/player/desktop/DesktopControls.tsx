import {
  Gauge,
  Keyboard,
  ListVideo,
  RectangleHorizontal,
  SkipForward,
} from "lucide-react";
import { useRef, useState } from "react";

import {
  anchorOf,
  CenterControls,
  CHIP,
  type ControlsProps,
  ControlsLayer,
  FullscreenButton,
  ROUND,
  SeekBar,
  seekBy,
  TitleBar,
} from "@/features/player/components/control-parts";
import { EnhanceChip } from "@/features/player/components/EnhanceChip";
import {
  HoldBadge,
  QualityChip,
} from "@/features/player/components/QualityChip";
import { ShortcutHelp } from "@/features/player/components/ShortcutHelp";
import { useAutoHide } from "@/features/player/hooks/use-auto-hide";
import { useHoldSpeed } from "@/features/player/hooks/use-hold-speed";
import { useShortcuts } from "@/features/player/hooks/use-shortcuts";
import { usePlayerStore } from "@/features/player/store";
import { cn } from "@/shared/lib/utils";

/**
 * Desktop: the same controls, driven by mouse and keyboard. Moving the mouse shows them, a click on the picture
 * plays or pauses, holding it plays at double speed, a double click toggles full screen; the speed and episode menus pop up from their buttons.
 */
export default function DesktopControls(props: ControlsProps) {
  const { state, send, isFullscreen } = props;
  const surfaceRef = useRef<HTMLElement>(null);
  const [scrubbing, setScrubbing] = useState(false);
  const controls = useAutoHide({ paused: state.paused, hold: scrubbing });
  useShortcuts(props, controls.show);
  const { holding, held, holdProps } = useHoldSpeed(props);
  const setHelp = usePlayerStore((s) => s.setShowShortcuts);
  const act = (handler: () => void) => () => {
    controls.touch();
    handler();
  };

  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents: the keyboard has its own shortcuts (useShortcuts)
    <section
      ref={surfaceRef}
      {...holdProps}
      aria-label="Điều khiển video"
      className={cn(
        "absolute inset-0 z-10 select-none text-white",
        !controls.visible && "cursor-none",
      )}
      onPointerMove={(e) => e.pointerType === "mouse" && controls.show()}
      onClick={(e) => {
        if (held() || (e.target as Element).closest("button, input, [role=dialog]"))
          return;
        send(state.paused ? "play" : "pause");
        controls.show();
      }}
      onDoubleClick={(e) =>
        !(e.target as Element).closest("button, input, [role=dialog]") &&
        props.onToggleFullscreen()
      }
    >
      {holding && <HoldBadge />}
      <ShortcutHelp />
      <ControlsLayer visible={controls.visible && !holding}>
        <TitleBar
          title={props.title}
          episodeName={props.episodeName}
          isFullscreen={isFullscreen}
          onExit={act(props.onToggleFullscreen)}
        />
        <CenterControls
          state={state}
          onSeek={(delta) => act(() => seekBy(props, delta))()}
          onToggle={act(() => send(state.paused ? "play" : "pause"))}
        />

        <div className="space-y-1 px-3 pb-[max(0.5rem,var(--inset-bottom))]">
          <SeekBar
            state={state}
            onSeek={(to) => act(() => send("seek", to))()}
            onScrubbing={setScrubbing}
          />

          <div className="flex items-center gap-2 pb-0.5">
            <button
              type="button"
              aria-label={`Tốc độ phát, đang ${state.rate}x`}
              onClick={(e) =>
                act(() =>
                  props.onOpenSpeed(
                    anchorOf(e.currentTarget, surfaceRef.current),
                  ),
                )()
              }
              className={CHIP}
            >
              <Gauge aria-hidden className="h-4 w-4" />
              {state.rate}x
            </button>
            {props.quality && (
              <QualityChip
                quality={props.quality}
                onOpen={(button) =>
                  act(() =>
                    props.quality?.onOpen(anchorOf(button, surfaceRef.current)),
                  )()
                }
              />
            )}
            {props.enhance && (
              <EnhanceChip
                active={props.enhance.active}
                onOpen={(button) =>
                  act(() => props.enhance?.onOpen(anchorOf(button, surfaceRef.current)))()
                }
              />
            )}
            <span className="flex-1" />
            {props.onOpenEpisodes && (
              <button
                type="button"
                onClick={(e) =>
                  act(() =>
                    props.onOpenEpisodes?.(
                      anchorOf(e.currentTarget, surfaceRef.current),
                    ),
                  )()
                }
                className={CHIP}
              >
                <ListVideo aria-hidden className="h-4 w-4" />
                Tập
              </button>
            )}
            {props.hasNextEpisode && props.onNextEpisode && (
              <button
                type="button"
                onClick={act(props.onNextEpisode)}
                className={CHIP}
              >
                <SkipForward aria-hidden className="h-4 w-4" />
                Tập tiếp
              </button>
            )}
            <button
              type="button"
              aria-label="Phím tắt"
              title="Phím tắt (?)"
              onClick={act(() => setHelp(true))}
              className={cn(ROUND, "h-9 w-9 shrink-0")}
            >
              <Keyboard aria-hidden className="h-5 w-5" />
            </button>
            {!isFullscreen && (
              <button
                type="button"
                aria-label={
                  props.isTheater ? "Thoát chế độ rạp" : "Chế độ rạp phim"
                }
                aria-pressed={props.isTheater}
                onClick={act(props.onToggleTheater)}
                className={cn(
                  ROUND,
                  "h-9 w-9 shrink-0",
                  props.isTheater && "bg-white/20",
                )}
              >
                <RectangleHorizontal aria-hidden className="h-5 w-5" />
              </button>
            )}
            <FullscreenButton
              isFullscreen={isFullscreen}
              onToggle={act(props.onToggleFullscreen)}
            />
          </div>
        </div>
      </ControlsLayer>
    </section>
  );
}
