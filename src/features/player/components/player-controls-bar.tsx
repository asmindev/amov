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
import type {
  PlayerMenu,
  SeekFeedbackState,
} from "../hooks/use-player-controller"
import { PlayerAudioSubOverlay } from "./player-audio-sub-overlay"
import { PlayerEpisodesOverlay } from "./player-episodes-overlay"

const PLAYBACK_RATES = [0.5, 0.75, 1, 1.25, 1.5, 2]

interface PlayerControlsBarProps {
  visible: boolean
  openMenu: PlayerMenu
  seekFeedback: SeekFeedbackState | null
  timelineRef: RefObject<HTMLDivElement | null>
  title: string
  episodeTitle?: string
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
  seekFeedback,
  timelineRef,
  title,
  episodeTitle,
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
  const remainingTime = Math.max(0, duration - currentTime)
  const activeSubtitle = selectedSubUrl
    ? subtitles.find((s) => s.url === selectedSubUrl)
    : undefined

  return (
    <div
      className={cn(
        "absolute inset-x-0 bottom-0 z-30 bg-gradient-to-t from-black/95 via-black/65 to-transparent px-4 pt-16 pb-5 transition-opacity duration-300 sm:px-8 sm:pb-6",
        visible || openMenu ? "opacity-100" : "pointer-events-none opacity-0"
      )}
    >
      {/* Netflix Seekbar + Remaining Time on Right */}
      <div className="mb-3 flex items-center gap-3.5">
        <div
          ref={timelineRef}
          onClick={(e) => onSeek(e.clientX)}
          onMouseMove={(e) => onTimelineHover(e.clientX)}
          onMouseLeave={onTimelineLeave}
          className="group/bar relative flex h-5 flex-1 cursor-pointer items-center"
        >
          {hoverTime !== null && (
            <div
              className="pointer-events-none absolute -top-8 -translate-x-1/2 rounded-[4px] border border-border bg-popover px-2 py-0.5 text-xs font-medium text-foreground shadow-lg"
              style={{ left: `${hoverX}px` }}
            >
              {formatTimeClock(hoverTime)}
            </div>
          )}

          <div className="relative h-[4px] w-full rounded-full bg-white/25 transition-all duration-150 group-hover/bar:h-[7px]">
            <div
              className="absolute inset-y-0 left-0 rounded-full bg-white/40"
              style={{ width: `${bufferedPct}%` }}
            />
            <div
              className="absolute inset-y-0 left-0 rounded-full bg-primary"
              style={{ width: `${progressPct}%` }}
            />
            <div
              className="absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 scale-75 rounded-full bg-primary shadow transition-transform group-hover/bar:scale-110"
              style={{ left: `${progressPct}%` }}
            />
          </div>
        </div>

        <span className="shrink-0 text-xs font-medium text-zinc-200 tabular-nums sm:text-sm">
          {duration > 0
            ? `-${formatTimeClock(remainingTime)}`
            : formatTimeClock(currentTime)}
        </span>
      </div>

      {/* 3-Zone Netflix Bottom Control Bar */}
      <div className="flex items-center justify-between gap-4">
        {/* Left: Playback + Volume */}
        <div className="flex items-center gap-2 sm:gap-5">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={playing ? "Pause" : "Play"}
            title={playing ? "Pause (Space)" : "Play (Space)"}
            onClick={onTogglePlay}
            className="h-10 w-10 text-white transition-transform hover:scale-115 hover:bg-transparent hover:text-white dark:hover:bg-transparent"
          >
            <Icon name={playing ? "pause" : "play_arrow"} filled size={34} />
          </Button>

          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Replay 10 seconds"
            title="Replay 10s (←)"
            onClick={() => onSeekBy(-10)}
            className={cn(
              "h-10 w-10 text-white/90 transition-all duration-150 hover:scale-115 hover:bg-transparent hover:text-white dark:hover:bg-transparent",
              seekFeedback?.direction === "backward" &&
                "scale-125 rounded-full bg-white/15 text-white ring-2 ring-white/40"
            )}
          >
            <Icon name="replay_10" size={28} />
          </Button>

          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Forward 10 seconds"
            title="Forward 10s (→)"
            onClick={() => onSeekBy(10)}
            className={cn(
              "h-10 w-10 text-white/90 transition-all duration-150 hover:scale-115 hover:bg-transparent hover:text-white dark:hover:bg-transparent",
              seekFeedback?.direction === "forward" &&
                "scale-125 rounded-full bg-white/15 text-white ring-2 ring-white/40"
            )}
          >
            <Icon name="forward_10" size={28} />
          </Button>

          <div className="group/vol relative flex items-center">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={muted ? "Unmute" : "Mute"}
              title={muted ? "Unmute (M)" : "Mute (M)"}
              onClick={onToggleMute}
              className="h-10 w-10 text-white/90 transition-transform hover:scale-115 hover:bg-transparent hover:text-white dark:hover:bg-transparent"
            >
              <Icon
                name={muted || volume === 0 ? "volume_off" : "volume_up"}
                size={26}
              />
            </Button>
            {/* Vertical Netflix Volume Popover on Hover */}
            <div className="pointer-events-none absolute bottom-12 left-1/2 hidden -translate-x-1/2 flex-col items-center rounded-[6px] border border-border bg-popover/95 px-2.5 py-3 opacity-0 shadow-2xl backdrop-blur-xl transition-opacity duration-150 group-hover/vol:pointer-events-auto group-hover/vol:opacity-100 sm:flex">
              <div className="flex h-24 items-center">
                <Slider
                  orientation="vertical"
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
          </div>
        </div>

        {/* Center: Title + Episode Info (Netflix signature) */}
        <div className="hidden min-w-0 flex-1 items-center justify-center gap-2 px-4 text-center md:flex">
          <span className="truncate text-sm font-bold tracking-[0.01em] text-white lg:text-base">
            {title}
          </span>
          {mediaType === "tv" && currentSeason && currentEpisode && (
            <span className="shrink-0 truncate text-xs font-normal text-zinc-400 lg:text-sm">
              S{currentSeason}:E{currentEpisode}
              {episodeTitle ? ` ${episodeTitle}` : ""}
            </span>
          )}
        </div>

        {/* Right: Utility & Experience Controls */}
        <div className="relative flex items-center gap-2 sm:gap-4">
          {hasEpisodes && nextEpisodeNumber && currentSeason && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Next Episode"
              title="Next Episode"
              onClick={() => onSelectEpisode(currentSeason, nextEpisodeNumber)}
              className="hidden h-10 w-10 text-white/90 transition-transform hover:scale-115 hover:bg-transparent hover:text-white md:inline-flex dark:hover:bg-transparent"
            >
              <Icon name="skip_next" size={28} />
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
                "h-10 w-10 transition-transform hover:scale-115 hover:bg-transparent dark:hover:bg-transparent",
                openMenu === "episodes"
                  ? "text-white"
                  : "text-white/90 hover:text-white"
              )}
            >
              <Icon name="video_library" size={25} />
            </Button>
          )}

          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Audio & Subtitles"
            aria-pressed={Boolean(selectedSubUrl)}
            title={
              activeSubtitle
                ? `Audio & Subtitles (${activeSubtitle.language || activeSubtitle.lang})`
                : "Audio & Subtitles (Off)"
            }
            onClick={() => toggleMenu("audioSub")}
            className={cn(
              "relative h-10 w-10 transition-transform hover:scale-115 hover:bg-transparent dark:hover:bg-transparent",
              openMenu === "audioSub" || selectedSubUrl
                ? "text-white"
                : "text-white/85 hover:text-white"
            )}
          >
            <Icon name="subtitles" filled={Boolean(selectedSubUrl)} size={27} />
            {selectedSubUrl && (
              <span
                aria-hidden="true"
                className="absolute bottom-1.5 left-1/2 h-[2.5px] w-4 -translate-x-1/2 rounded-full bg-primary shadow-[0_0_6px_rgba(229,9,20,0.8)]"
              />
            )}
          </Button>

          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={`Playback speed ${playbackRate}x`}
            title={`Speed (${playbackRate}x)`}
            onClick={() => toggleMenu("speed")}
            className={cn(
              "hidden h-10 w-10 transition-transform hover:scale-115 hover:bg-transparent sm:inline-flex dark:hover:bg-transparent",
              openMenu === "speed"
                ? "text-white"
                : "text-white/90 hover:text-white"
            )}
          >
            <Icon name="speed" size={25} />
          </Button>

          {sources.length > 1 && (
            <Button
              type="button"
              variant="outline"
              size="xs"
              title={`Quality (${activeSource?.quality || "Auto"})`}
              onClick={() => toggleMenu("quality")}
              className={cn(
                "h-7 rounded-[4px] border-white/35 bg-transparent px-2 text-[11px] font-medium text-white hover:border-white hover:bg-transparent dark:border-white/35 dark:bg-transparent",
                openMenu === "quality" && "border-white"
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
            title={isFullscreen ? "Exit Fullscreen (F)" : "Fullscreen (F)"}
            onClick={onToggleFullscreen}
            className="h-10 w-10 text-white/90 transition-transform hover:scale-115 hover:bg-transparent hover:text-white dark:hover:bg-transparent"
          >
            <Icon
              name={isFullscreen ? "fullscreen_exit" : "fullscreen"}
              size={30}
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
