import type { RefObject } from "react"
import { Button } from "@/components/ui/button"
import { Slider } from "@/components/ui/slider"
import { cn, formatTimeClock } from "@/core/utils"
import { Icon } from "@/design-system/components/icon"
import type {
  MediaType,
  TmdbEpisode,
  TmdbSeasonSummary,
} from "@/domain/types/media.types"
import type {
  AudioTrackItem,
  StreamSource,
  StreamSubtitle,
} from "@/domain/types/player.types"
import type { PlayerMenu } from "../hooks/use-player-controller"
import { PlayerAudioSubOverlay } from "./player-audio-sub-overlay"
import { PlayerEpisodesOverlay } from "./player-episodes-overlay"

const PLAYBACK_RATES = [0.5, 0.75, 1, 1.25, 1.5, 2]

interface PlayerControlsBarProps {
  visible: boolean
  openMenu: PlayerMenu
  timelineRef: RefObject<HTMLDivElement | null>
  playing: boolean
  currentTime: number
  duration: number
  bufferedPct: number
  progressPct: number
  hoverTime: number | null
  hoverX: number
  volume: number
  muted: boolean
  playbackRate: number
  isFullscreen: boolean
  mediaType: MediaType
  seasons: TmdbSeasonSummary[]
  drawerSeason: number
  currentSeason?: number
  currentEpisode?: number
  nextEpisodeNumber?: number
  episodes: TmdbEpisode[]
  episodesLoading: boolean
  sources: StreamSource[]
  qualityIdx: number
  activeSource?: StreamSource
  audioTracks: AudioTrackItem[]
  selectedAudio: number
  subtitles: StreamSubtitle[]
  selectedSubUrl: string | null
  isFetchingExternalSubs: boolean
  subOffset: number
  subSize: number
  subBg: string
  subBold: boolean
  onSeek: (clientX: number) => void
  onTimelineHover: (clientX: number) => void
  onTimelineLeave: () => void
  onTogglePlay: () => void
  onSeekBy: (delta: number) => void
  onToggleMute: () => void
  onChangeVolume: (val: number) => void
  onChangePlaybackRate: (rate: number) => void
  onToggleFullscreen: () => void
  onSetOpenMenu: (menu: PlayerMenu) => void
  onSelectQuality: (idx: number) => void
  onSelectAudio: (id: number) => void
  onSelectSubtitle: (url: string | null) => void
  onFetchExternalSubtitles: () => void
  onChangeSubOffset: (offset: number) => void
  onChangeSubSize: (size: number) => void
  onChangeSubBg: (bg: string) => void
  onChangeSubBold: (bold: boolean) => void
  onResetSubtitleStyle: () => void
  onChangeDrawerSeason: (season: number) => void
  onSelectEpisode: (season: number, episode: number) => void
}

export function PlayerControlsBar({
  visible,
  openMenu,
  timelineRef,
  playing,
  currentTime,
  duration,
  bufferedPct,
  progressPct,
  hoverTime,
  hoverX,
  volume,
  muted,
  playbackRate,
  isFullscreen,
  mediaType,
  seasons,
  drawerSeason,
  currentSeason,
  currentEpisode,
  nextEpisodeNumber,
  episodes,
  episodesLoading,
  sources,
  qualityIdx,
  activeSource,
  audioTracks,
  selectedAudio,
  subtitles,
  selectedSubUrl,
  isFetchingExternalSubs,
  subOffset,
  subSize,
  subBg,
  subBold,
  onSeek,
  onTimelineHover,
  onTimelineLeave,
  onTogglePlay,
  onSeekBy,
  onToggleMute,
  onChangeVolume,
  onChangePlaybackRate,
  onToggleFullscreen,
  onSetOpenMenu,
  onSelectQuality,
  onSelectAudio,
  onSelectSubtitle,
  onFetchExternalSubtitles,
  onChangeSubOffset,
  onChangeSubSize,
  onChangeSubBg,
  onChangeSubBold,
  onResetSubtitleStyle,
  onChangeDrawerSeason,
  onSelectEpisode,
}: PlayerControlsBarProps) {
  const toggleMenu = (target: Exclude<PlayerMenu, null>) =>
    onSetOpenMenu(openMenu === target ? null : target)

  const hasEpisodes = mediaType === "tv" && seasons.length > 0

  return (
    <div
      className={cn(
        "absolute inset-x-0 bottom-0 z-30 bg-gradient-to-t from-black/95 via-black/65 to-transparent px-4 pt-14 pb-5 transition-opacity duration-300 sm:px-8",
        visible || openMenu ? "opacity-100" : "pointer-events-none opacity-0"
      )}
    >
      {/* Netflix Hover-Expanding Seekbar */}
      <div
        ref={timelineRef}
        onClick={(e) => onSeek(e.clientX)}
        onMouseMove={(e) => onTimelineHover(e.clientX)}
        onMouseLeave={onTimelineLeave}
        className="group/bar relative mb-3.5 flex h-5 cursor-pointer items-center"
      >
        {hoverTime !== null && (
          <div
            className="pointer-events-none absolute -top-8 -translate-x-1/2 rounded-[4px] border border-border bg-popover px-2 py-0.5 text-[11px] font-medium text-foreground shadow-lg"
            style={{ left: `${hoverX}px` }}
          >
            {formatTimeClock(hoverTime)}
          </div>
        )}

        <div className="relative h-[3px] w-full rounded-full bg-white/25 transition-all duration-150 group-hover/bar:h-[7px]">
          <div
            className="absolute inset-y-0 left-0 rounded-full bg-white/40"
            style={{ width: `${bufferedPct}%` }}
          />
          <div
            className="absolute inset-y-0 left-0 rounded-full bg-primary"
            style={{ width: `${progressPct}%` }}
          />
          <div
            className="absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 scale-0 rounded-full bg-primary shadow transition-transform group-hover/bar:scale-100"
            style={{ left: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Controls Row */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-1 sm:gap-3">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={playing ? "Pause" : "Play"}
            onClick={onTogglePlay}
            className="h-10 w-10 text-foreground hover:scale-105 hover:bg-white/10 dark:hover:bg-white/10"
          >
            <Icon name={playing ? "pause" : "play_arrow"} filled size={30} />
          </Button>

          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Replay 10 seconds"
            onClick={() => onSeekBy(-10)}
            className="h-9 w-9 text-foreground/90 hover:scale-105 hover:bg-white/10 hover:text-foreground dark:hover:bg-white/10"
          >
            <Icon name="replay_10" size={24} />
          </Button>

          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Forward 10 seconds"
            onClick={() => onSeekBy(10)}
            className="h-9 w-9 text-foreground/90 hover:scale-105 hover:bg-white/10 hover:text-foreground dark:hover:bg-white/10"
          >
            <Icon name="forward_10" size={24} />
          </Button>

          <div className="group/vol flex items-center">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={muted ? "Unmute" : "Mute"}
              title={muted ? "Unmute" : "Mute"}
              onClick={onToggleMute}
              className="h-9 w-9 text-foreground/90 hover:scale-105 hover:bg-white/10 hover:text-foreground dark:hover:bg-white/10"
            >
              <Icon
                name={muted || volume === 0 ? "volume_off" : "volume_up"}
                size={22}
              />
            </Button>
            <div className="hidden w-0 overflow-hidden opacity-0 transition-all duration-200 group-hover/vol:ml-2 group-hover/vol:w-20 group-hover/vol:opacity-100 sm:block">
              <Slider
                aria-label="Volume"
                min={0}
                max={1}
                step={0.05}
                value={[muted ? 0 : volume]}
                onValueChange={(val) => {
                  const next = Array.isArray(val) ? val[0] : val
                  if (typeof next === "number") onChangeVolume(next)
                }}
              />
            </div>
          </div>

          <span className="ml-1 text-xs font-medium text-muted-foreground tabular-nums sm:text-sm">
            {formatTimeClock(currentTime)} / {formatTimeClock(duration)}
          </span>
        </div>

        <div className="relative flex items-center gap-1 sm:gap-2">
          {hasEpisodes && nextEpisodeNumber && currentSeason && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Next Episode"
              title="Next Episode"
              onClick={() => onSelectEpisode(currentSeason, nextEpisodeNumber)}
              className="hidden h-9 w-9 text-foreground/90 hover:scale-105 hover:bg-white/10 hover:text-foreground md:inline-flex dark:hover:bg-white/10"
            >
              <Icon name="skip_next" size={24} />
            </Button>
          )}

          {hasEpisodes && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Episodes"
              title="Episodes"
              onClick={() => toggleMenu("episodes")}
              className={cn(
                "h-9 w-9 hover:scale-105 hover:bg-white/10 dark:hover:bg-white/10",
                openMenu === "episodes"
                  ? "bg-white/15 text-foreground"
                  : "text-foreground/90 hover:text-foreground"
              )}
            >
              <Icon name="video_library" size={22} />
            </Button>
          )}

          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Audio & Subtitles"
            title="Audio & Subtitles"
            onClick={() => toggleMenu("audioSub")}
            className={cn(
              "h-9 w-9 hover:scale-105 hover:bg-white/10 dark:hover:bg-white/10",
              openMenu === "audioSub"
                ? "bg-white/15 text-foreground"
                : "text-foreground/90 hover:text-foreground"
            )}
          >
            <Icon name="subtitles" size={22} />
          </Button>

          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => toggleMenu("speed")}
            className={cn(
              "hidden h-9 rounded-[4px] px-2.5 text-xs font-medium tabular-nums hover:bg-white/10 sm:inline-flex dark:hover:bg-white/10",
              openMenu === "speed"
                ? "bg-white/15 text-foreground"
                : "text-foreground/90 hover:text-foreground"
            )}
          >
            {playbackRate}x
          </Button>

          {sources.length > 1 && (
            <Button
              type="button"
              variant="outline"
              size="xs"
              onClick={() => toggleMenu("quality")}
              className={cn(
                "h-7 rounded-[4px] border-white/30 bg-transparent px-2.5 text-xs font-medium text-foreground hover:border-foreground hover:bg-white/10 dark:border-white/30 dark:bg-transparent",
                openMenu === "quality" && "border-foreground bg-white/15"
              )}
            >
              {activeSource?.quality || "Auto"}
            </Button>
          )}

          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={isFullscreen ? "Exit fullscreen" : "Fullscreen"}
            onClick={onToggleFullscreen}
            className="h-9 w-9 text-foreground/90 hover:scale-105 hover:bg-white/10 hover:text-foreground dark:hover:bg-white/10"
          >
            <Icon
              name={isFullscreen ? "fullscreen_exit" : "fullscreen"}
              size={26}
            />
          </Button>

          {/* Popovers */}
          {openMenu === "episodes" && hasEpisodes && (
            <PlayerEpisodesOverlay
              seasons={seasons}
              drawerSeason={drawerSeason}
              currentSeason={currentSeason}
              currentEpisode={currentEpisode}
              episodes={episodes}
              isLoading={episodesLoading}
              onChangeSeason={onChangeDrawerSeason}
              onSelectEpisode={onSelectEpisode}
              onClose={() => onSetOpenMenu(null)}
            />
          )}

          {openMenu === "audioSub" && (
            <PlayerAudioSubOverlay
              audioTracks={audioTracks}
              selectedAudio={selectedAudio}
              onSelectAudio={onSelectAudio}
              subtitles={subtitles}
              selectedSubUrl={selectedSubUrl}
              isFetchingExternalSubs={isFetchingExternalSubs}
              onFetchExternalSubtitles={onFetchExternalSubtitles}
              onSelectSubtitle={onSelectSubtitle}
              subOffset={subOffset}
              onChangeSubOffset={onChangeSubOffset}
              subSize={subSize}
              onChangeSubSize={onChangeSubSize}
              subBg={subBg}
              onChangeSubBg={onChangeSubBg}
              subBold={subBold}
              onChangeSubBold={onChangeSubBold}
              onResetSubtitleStyle={onResetSubtitleStyle}
              onClose={() => onSetOpenMenu(null)}
            />
          )}

          {openMenu === "speed" && (
            <div className="absolute right-10 bottom-14 z-40 w-32 rounded-[6px] border border-border bg-popover/95 p-1.5 shadow-2xl backdrop-blur-xl">
              <p className="px-2.5 py-1 text-[11px] font-medium tracking-[0.08em] text-muted-foreground uppercase">
                Speed
              </p>
              {PLAYBACK_RATES.map((rate) => {
                const isSelected = rate === playbackRate
                return (
                  <Button
                    key={rate}
                    type="button"
                    variant="ghost"
                    onClick={() => onChangePlaybackRate(rate)}
                    className={cn(
                      "h-8 w-full justify-between rounded-[4px] px-2.5 text-xs font-medium tabular-nums",
                      isSelected
                        ? "bg-primary text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground dark:hover:bg-primary/90"
                        : "text-zinc-200 hover:bg-accent hover:text-foreground"
                    )}
                  >
                    <span>{rate}x</span>
                    {isSelected && <Icon name="check" size={14} />}
                  </Button>
                )
              })}
            </div>
          )}

          {openMenu === "quality" && (
            <div className="absolute right-0 bottom-14 z-40 w-40 rounded-[6px] border border-border bg-popover/95 p-1.5 shadow-2xl backdrop-blur-xl">
              <p className="px-2.5 py-1 text-[11px] font-medium tracking-[0.08em] text-muted-foreground uppercase">
                Quality
              </p>
              {sources.map((s, idx) => {
                const isSelected = idx === qualityIdx
                return (
                  <Button
                    key={`${s.quality}-${idx}`}
                    type="button"
                    variant="ghost"
                    onClick={() => onSelectQuality(idx)}
                    className={cn(
                      "h-8 w-full justify-between rounded-[4px] px-2.5 text-xs font-medium",
                      isSelected
                        ? "bg-primary text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground dark:hover:bg-primary/90"
                        : "text-zinc-200 hover:bg-accent hover:text-foreground"
                    )}
                  >
                    <span>{s.quality}</span>
                    {isSelected && <Icon name="check" size={14} />}
                  </Button>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
