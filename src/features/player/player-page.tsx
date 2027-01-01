import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { useNavigate } from "@tanstack/react-router"
import { PLAYER_CONFIG } from "@/core/config/player.config"
import { cn, formatTimeClock } from "@/core/utils"
import { Icon } from "@/design-system/components/icon"
import { getTmdbImageUrl } from "@/domain/helpers/tmdb-image"
import type { MediaType } from "@/domain/types/media.types"
import type { AudioTrackItem, PlayerError } from "@/domain/types/player.types"
import { decryptorQueries } from "@/services/decryptor/decryptor.queries"
import { subtitleService } from "@/services/subtitles/subtitle.service"
import { tmdbQueries } from "@/services/tmdb/tmdb.queries"
import { useLibraryStore } from "@/state/library.store"
import { usePreferencesStore } from "@/state/preferences.store"
import { SubtitleLayer } from "./components/subtitle-layer"
import {
  attachStreamEngine,
  type StreamEngineHandle,
} from "./engine/stream-engine"
import { useSubtitleController } from "./subtitles/use-subtitle-controller"

interface PlayerPageProps {
  mediaType: MediaType
  id: string
  season?: number
  episode?: number
}

export function PlayerPage({ mediaType, id, season, episode }: PlayerPageProps) {
  const navigate = useNavigate()
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const containerRef = useRef<HTMLDivElement | null>(null)
  const timelineRef = useRef<HTMLDivElement | null>(null)
  const engineRef = useRef<StreamEngineHandle | null>(null)
  const hideUiTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const preferredProvider = usePreferencesStore((s) => s.preferredProvider)
  const setPreferredProvider = usePreferencesStore((s) => s.setPreferredProvider)
  const subSize = usePreferencesStore((s) => s.subSize)
  const subBg = usePreferencesStore((s) => s.subBg)
  const subFont = usePreferencesStore((s) => s.subFont)
  const subLineHeight = usePreferencesStore((s) => s.subLineHeight)
  const subOffset = usePreferencesStore((s) => s.subOffset)
  const subMargin = usePreferencesStore((s) => s.subMargin)
  const setSubOffset = usePreferencesStore((s) => s.setSubOffset)

  const saveProgress = useLibraryStore((s) => s.saveProgress)
  const getProgress = useLibraryStore((s) => s.getProgress)

  const detailQuery = useQuery(tmdbQueries.detail(mediaType, id))
  const providersQuery = useQuery(decryptorQueries.providers())
  const providers = useMemo(
    () => providersQuery.data ?? [...PLAYER_CONFIG.defaultProviders],
    [providersQuery.data]
  )

  const [providerIdx, setProviderIdx] = useState(() => {
    const idx = providers.indexOf(preferredProvider)
    return idx >= 0 ? idx : 0
  })
  const activeProvider = providers[providerIdx] ?? providers[0]

  const detail = detailQuery.data
  const title = detail?.title || detail?.name || "Loading..."
  const year = (detail?.release_date || detail?.first_air_date || "").slice(0, 4)
  const imdbId = detail?.imdb_id || detail?.external_ids?.imdb_id || ""

  const sourcesQuery = useQuery({
    ...decryptorQueries.sources({
      tmdbId: id,
      mediaType,
      title,
      provider: activeProvider,
      year,
      imdbId,
      seasonId: season,
      episodeId: episode,
    }),
    enabled: Boolean(detail),
  })

  const subsourceQuery = useQuery({
    queryKey: ["subsource", id, imdbId, season, episode],
    queryFn: ({ signal }) =>
      subtitleService.searchSubsource(
        { tmdbId: id, imdbId, title, season, episode },
        signal
      ),
    enabled: Boolean(detail),
    staleTime: 1000 * 60 * 15,
  })

  const sources = sourcesQuery.data?.sources ?? []
  const subtitles = useMemo(() => {
    const list = [
      ...(sourcesQuery.data?.subtitles ?? []),
      ...(subsourceQuery.data ?? []),
    ]
    const seen = new Set<string>()
    return list.filter((s) => {
      if (seen.has(s.url)) return false
      seen.add(s.url)
      return true
    })
  }, [sourcesQuery.data?.subtitles, subsourceQuery.data])

  const [qualityIdx, setQualityIdx] = useState(0)
  const [selectedSubUrl, setSelectedSubUrl] = useState<string | null>(null)
  const [audioTracks, setAudioTracks] = useState<AudioTrackItem[]>([])
  const [selectedAudio, setSelectedAudio] = useState(-1)
  const [playing, setPlaying] = useState(false)
  const [buffering, setBuffering] = useState(true)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [bufferedPct, setBufferedPct] = useState(0)
  const [volume, setVolume] = useState(1)
  const [muted, setMuted] = useState(false)
  const [uiVisible, setUiVisible] = useState(true)
  const [hoverTime, setHoverTime] = useState<number | null>(null)
  const [hoverX, setHoverX] = useState(0)
  const [openMenu, setOpenMenu] = useState<
    "provider" | "quality" | "audioSub" | null
  >(null)
  const [streamError, setStreamError] = useState<PlayerError | null>(null)

  const activeSource = sources[qualityIdx] ?? sources[0]

  const { activeCues } = useSubtitleController(
    subtitles,
    selectedSubUrl,
    setSelectedSubUrl,
    subOffset,
    currentTime
  )

  const showUiTemporarily = useCallback(() => {
    setUiVisible(true)
    if (hideUiTimerRef.current) clearTimeout(hideUiTimerRef.current)
    hideUiTimerRef.current = setTimeout(() => {
      setUiVisible(false)
    }, 3000)
  }, [])

  useEffect(() => {
    const video = videoRef.current
    if (!video || !activeSource) return

    const saved = getProgress(mediaType, id, season, episode)
    const handle = attachStreamEngine(
      video,
      activeSource,
      {
        imdbId,
        season,
        episode,
        startTime: saved?.currentTime,
      },
      {
        onAudioTracks: (tracks, selected) => {
          setAudioTracks(tracks)
          setSelectedAudio(selected)
        },
        onAudioTrackSwitched: (idx) => setSelectedAudio(idx),
        onReady: () => {
          setBuffering(false)
          setStreamError(null)
        },
        onError: (err) => {
          if (qualityIdx + 1 < sources.length) {
            setQualityIdx((q) => q + 1)
          } else if (providerIdx + 1 < providers.length) {
            setQualityIdx(0)
            setProviderIdx((p) => p + 1)
          } else {
            setStreamError(err)
          }
        },
      }
    )

    engineRef.current = handle
    return () => {
      handle.destroy()
      engineRef.current = null
    }
  }, [
    activeSource,
    mediaType,
    id,
    season,
    episode,
    imdbId,
    qualityIdx,
    sources.length,
    providerIdx,
    providers.length,
    getProgress,
  ])

  useEffect(() => {
    if (sourcesQuery.isError && providerIdx + 1 < providers.length) {
      const t = setTimeout(() => {
        setQualityIdx(0)
        setProviderIdx((p) => p + 1)
      }, 250)
      return () => clearTimeout(t)
    }
  }, [sourcesQuery.isError, providerIdx, providers.length])

  useEffect(() => {
    if (!detail || currentTime < 5) return
    const timer = setInterval(() => {
      saveProgress({
        mediaId: id,
        mediaType,
        title,
        posterPath: detail.poster_path ?? null,
        backdropPath: detail.backdrop_path ?? null,
        season,
        episode,
        currentTime,
        duration,
        updatedAt: Date.now(),
      })
    }, PLAYER_CONFIG.progressSyncIntervalMs)
    return () => clearInterval(timer)
  }, [
    detail,
    id,
    mediaType,
    title,
    season,
    episode,
    currentTime,
    duration,
    saveProgress,
  ])

  const togglePlay = useCallback(() => {
    const v = videoRef.current
    if (!v) return
    if (v.paused) void v.play()
    else v.pause()
  }, [])

  const toggleFullscreen = useCallback(() => {
    const el = containerRef.current
    if (!el) return
    if (document.fullscreenElement) void document.exitFullscreen()
    else void el.requestFullscreen()
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === "Space" || e.key.toLowerCase() === "k") {
        e.preventDefault()
        togglePlay()
        showUiTemporarily()
      } else if (e.key.toLowerCase() === "f") {
        e.preventDefault()
        toggleFullscreen()
      } else if (e.key === "ArrowRight" && videoRef.current) {
        videoRef.current.currentTime += 10
        showUiTemporarily()
      } else if (e.key === "ArrowLeft" && videoRef.current) {
        videoRef.current.currentTime -= 10
        showUiTemporarily()
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [togglePlay, toggleFullscreen, showUiTemporarily])

  const progressPct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0

  const handleTimelineSeek = (clientX: number) => {
    const el = timelineRef.current
    const v = videoRef.current
    if (!el || !v || !duration) return
    const rect = el.getBoundingClientRect()
    const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width))
    const t = ratio * duration
    v.currentTime = t
    setCurrentTime(t)
  }

  return (
    <div
      ref={containerRef}
      onMouseMove={showUiTemporarily}
      className={cn(
        "relative h-screen w-screen overflow-hidden bg-black select-none",
        !uiVisible && playing && !openMenu ? "cursor-none" : "cursor-default"
      )}
    >
      <video
        ref={videoRef}
        poster={getTmdbImageUrl(detail?.backdrop_path, "w1280") ?? undefined}
        playsInline
        onClick={() => {
          setOpenMenu(null)
          togglePlay()
          showUiTemporarily()
        }}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onWaiting={() => setBuffering(true)}
        onPlaying={() => setBuffering(false)}
        onTimeUpdate={(e) => {
          const v = e.currentTarget
          setCurrentTime(v.currentTime)
          if (v.buffered.length > 0 && v.duration > 0) {
            setBufferedPct(
              Math.min(100, (v.buffered.end(v.buffered.length - 1) / v.duration) * 100)
            )
          }
        }}
        onDurationChange={(e) => setDuration(e.currentTarget.duration || 0)}
        className="h-full w-full object-contain"
      />

      <SubtitleLayer
        cues={activeCues}
        uiVisible={uiVisible}
        subMargin={subMargin}
        subFont={subFont}
        subSize={subSize}
        subLineHeight={subLineHeight}
        subBg={subBg}
      />

      {/* Buffering / Connecting */}
      {(sourcesQuery.isLoading || buffering) && !streamError && (
        <div className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 bg-black/35">
          <div className="h-10 w-10 animate-spin rounded-full border-2 border-white/20 border-t-[#e50914]" />
          <p className="text-xs font-semibold tracking-wider text-zinc-300 uppercase">
            {sourcesQuery.isLoading
              ? `Connecting to ${activeProvider}...`
              : "Buffering..."}
          </p>
        </div>
      )}

      {/* Error Overlay */}
      {streamError && (
        <div className="absolute inset-0 z-40 flex flex-col items-center justify-center gap-3 bg-black/90 px-6 text-center">
          <Icon name="wifi_off" size={44} className="text-[#e50914]" />
          <h2 className="text-lg font-bold text-white">{streamError.message}</h2>
          <p className="max-w-md text-sm text-zinc-400">{streamError.details}</p>
          <button
            type="button"
            onClick={() => {
              setStreamError(null)
              setQualityIdx(0)
              setProviderIdx(0)
            }}
            className="mt-2 rounded-[4px] bg-[#e50914] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#f6121d]"
          >
            Try Again
          </button>
        </div>
      )}

      {/* Top Controls */}
      <div
        className={cn(
          "absolute inset-x-0 top-0 z-30 flex items-center justify-between bg-gradient-to-b from-black/85 to-transparent px-4 py-4 transition-opacity duration-300 sm:px-8",
          uiVisible || openMenu ? "opacity-100" : "pointer-events-none opacity-0"
        )}
      >
        <button
          type="button"
          onClick={() =>
            void navigate({
              to: "/movie/$movieId",
              params: { movieId: id },
              search: { type: mediaType },
            })
          }
          className="inline-flex items-center gap-2 text-white/90 transition hover:text-white"
        >
          <Icon name="arrow_back" size={28} />
          <span className="text-sm font-semibold sm:text-base">{title}</span>
          {mediaType === "tv" && season && episode && (
            <span className="text-xs text-zinc-400 sm:text-sm">
              S{season}:E{episode}
            </span>
          )}
        </button>

        <div className="relative">
          <button
            type="button"
            onClick={() =>
              setOpenMenu((m) => (m === "provider" ? null : "provider"))
            }
            className="inline-flex items-center gap-1.5 rounded-[4px] bg-white/10 px-3 py-1.5 text-xs font-medium text-white backdrop-blur transition hover:bg-white/20"
          >
            <Icon name="dns" size={16} />
            {activeProvider}
          </button>
          {openMenu === "provider" && (
            <div className="absolute right-0 mt-2 w-44 rounded-[4px] bg-[#181818] p-1.5 shadow-2xl ring-1 ring-white/15">
              {providers.map((p, idx) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => {
                    setProviderIdx(idx)
                    setQualityIdx(0)
                    setPreferredProvider(p)
                    setStreamError(null)
                    setOpenMenu(null)
                  }}
                  className={cn(
                    "flex w-full items-center justify-between rounded-[2px] px-3 py-2 text-xs font-medium",
                    idx === providerIdx
                      ? "bg-[#e50914] text-white"
                      : "text-zinc-300 hover:bg-[#2a2a2a]"
                  )}
                >
                  <span>{p}</span>
                  {idx === providerIdx && <Icon name="check" size={15} />}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Bottom Netflix Controls */}
      <div
        className={cn(
          "absolute inset-x-0 bottom-0 z-30 bg-gradient-to-t from-black/95 via-black/60 to-transparent px-4 pt-12 pb-5 transition-opacity duration-300 sm:px-8",
          uiVisible || openMenu ? "opacity-100" : "pointer-events-none opacity-0"
        )}
      >
        {/* Custom Netflix Hover-Expanding Progress Bar */}
        <div
          ref={timelineRef}
          onClick={(e) => handleTimelineSeek(e.clientX)}
          onMouseMove={(e) => {
            if (!timelineRef.current || !duration) return
            const rect = timelineRef.current.getBoundingClientRect()
            const ratio = Math.min(
              1,
              Math.max(0, (e.clientX - rect.left) / rect.width)
            )
            setHoverTime(ratio * duration)
            setHoverX(e.clientX - rect.left)
          }}
          onMouseLeave={() => setHoverTime(null)}
          className="group/bar relative mb-3 flex h-5 cursor-pointer items-center"
        >
          {hoverTime !== null && (
            <div
              className="pointer-events-none absolute -top-7 -translate-x-1/2 rounded-[2px] bg-[#181818] px-2 py-0.5 text-[11px] font-semibold text-white ring-1 ring-white/20"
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
              className="absolute inset-y-0 left-0 rounded-full bg-[#e50914]"
              style={{ width: `${progressPct}%` }}
            />
            <div
              className="absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 scale-0 rounded-full bg-[#e50914] shadow transition-transform group-hover/bar:scale-100"
              style={{ left: `${progressPct}%` }}
            />
          </div>
        </div>

        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 sm:gap-5">
            <button
              type="button"
              onClick={togglePlay}
              className="text-white transition hover:scale-110"
            >
              <Icon name={playing ? "pause" : "play_arrow"} filled size={32} />
            </button>

            <button
              type="button"
              onClick={() => {
                if (videoRef.current) videoRef.current.currentTime -= 10
              }}
              className="text-white/90 transition hover:scale-110 hover:text-white"
            >
              <Icon name="replay_10" size={26} />
            </button>

            <button
              type="button"
              onClick={() => {
                if (videoRef.current) videoRef.current.currentTime += 10
              }}
              className="text-white/90 transition hover:scale-110 hover:text-white"
            >
              <Icon name="forward_10" size={26} />
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  const v = videoRef.current
                  if (!v) return
                  v.muted = !v.muted
                  setMuted(v.muted)
                }}
                className="text-white/90 transition hover:text-white"
              >
                <Icon
                  name={muted || volume === 0 ? "volume_off" : "volume_up"}
                  size={24}
                />
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={muted ? 0 : volume}
                onChange={(e) => {
                  const val = Number(e.target.value)
                  if (videoRef.current) {
                    videoRef.current.volume = val
                    videoRef.current.muted = val === 0
                  }
                  setVolume(val)
                  setMuted(val === 0)
                }}
                className="hidden w-20 cursor-pointer accent-[#e50914] sm:block"
              />
            </div>

            <span className="text-xs font-medium text-zinc-300 tabular-nums">
              {formatTimeClock(currentTime)} / {formatTimeClock(duration)}
            </span>
          </div>

          <div className="relative flex items-center gap-3 sm:gap-4">
            <button
              type="button"
              onClick={() =>
                setOpenMenu((m) => (m === "audioSub" ? null : "audioSub"))
              }
              className="inline-flex items-center gap-1.5 text-white/90 transition hover:scale-105 hover:text-white"
            >
              <Icon name="subtitles" size={24} />
              <span className="hidden text-xs font-medium sm:inline">
                Audio &amp; Subtitles
              </span>
            </button>

            {sources.length > 1 && (
              <button
                type="button"
                onClick={() =>
                  setOpenMenu((m) => (m === "quality" ? null : "quality"))
                }
                className="rounded-[2px] border border-white/30 px-2 py-0.5 text-xs font-semibold text-white hover:border-white"
              >
                {activeSource?.quality || "Auto"}
              </button>
            )}

            <button
              type="button"
              onClick={toggleFullscreen}
              className="text-white/90 transition hover:scale-110 hover:text-white"
            >
              <Icon name="fullscreen" size={28} />
            </button>

            {/* Audio & Subtitles Popover */}
            {openMenu === "audioSub" && (
              <div className="absolute right-0 bottom-12 w-80 rounded-[4px] bg-[#181818] p-4 shadow-2xl ring-1 ring-white/15">
                <div className="grid grid-cols-1 gap-4">
                  {audioTracks.length > 1 && (
                    <div>
                      <p className="mb-1.5 text-xs font-bold text-zinc-400 uppercase">
                        Audio
                      </p>
                      <div className="space-y-1">
                        {audioTracks.map((t) => (
                          <button
                            key={t.id}
                            type="button"
                            onClick={() => {
                              engineRef.current?.setAudioTrack(t.id)
                              setSelectedAudio(t.id)
                            }}
                            className={cn(
                              "flex w-full items-center justify-between rounded-[2px] px-2.5 py-1.5 text-xs",
                              t.id === selectedAudio
                                ? "bg-white/15 font-semibold text-white"
                                : "text-zinc-300 hover:bg-white/10"
                            )}
                          >
                            <span>{t.name}</span>
                            {t.id === selectedAudio && (
                              <Icon name="check" size={14} />
                            )}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <div>
                    <div className="mb-2 flex items-center justify-between">
                      <p className="text-xs font-bold text-zinc-400 uppercase">
                        Subtitles
                      </p>
                      <div className="flex items-center gap-1.5 text-xs">
                        <button
                          type="button"
                          onClick={() =>
                            setSubOffset(Number((subOffset - 0.5).toFixed(1)))
                          }
                          className="rounded bg-[#2a2a2a] px-2 py-0.5 text-white hover:bg-[#3a3a3a]"
                        >
                          -0.5s
                        </button>
                        <span className="w-10 text-center text-zinc-300 tabular-nums">
                          {subOffset > 0 ? `+${subOffset}` : subOffset}s
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setSubOffset(Number((subOffset + 0.5).toFixed(1)))
                          }
                          className="rounded bg-[#2a2a2a] px-2 py-0.5 text-white hover:bg-[#3a3a3a]"
                        >
                          +0.5s
                        </button>
                      </div>
                    </div>

                    <div className="max-h-48 space-y-1 overflow-y-auto">
                      <button
                        type="button"
                        onClick={() => setSelectedSubUrl(null)}
                        className={cn(
                          "flex w-full items-center justify-between rounded-[2px] px-2.5 py-1.5 text-left text-xs",
                          !selectedSubUrl
                            ? "bg-white/15 font-semibold text-white"
                            : "text-zinc-300 hover:bg-white/10"
                        )}
                      >
                        <span>Off</span>
                        {!selectedSubUrl && <Icon name="check" size={14} />}
                      </button>
                      {subtitles.map((s) => (
                        <button
                          key={s.url}
                          type="button"
                          onClick={() => setSelectedSubUrl(s.url)}
                          className={cn(
                            "flex w-full items-center justify-between gap-2 rounded-[2px] px-2.5 py-1.5 text-left text-xs",
                            selectedSubUrl === s.url
                              ? "bg-white/15 font-semibold text-white"
                              : "text-zinc-300 hover:bg-white/10"
                          )}
                        >
                          <span className="truncate">
                            {s.label || s.language || s.lang}
                          </span>
                          {selectedSubUrl === s.url && (
                            <Icon name="check" size={14} />
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {openMenu === "quality" && (
              <div className="absolute right-0 bottom-12 w-36 rounded-[4px] bg-[#181818] p-1.5 shadow-2xl ring-1 ring-white/15">
                {sources.map((s, idx) => (
                  <button
                    key={`${s.quality}-${idx}`}
                    type="button"
                    onClick={() => {
                      setQualityIdx(idx)
                      setOpenMenu(null)
                    }}
                    className={cn(
                      "block w-full rounded-[2px] px-3 py-1.5 text-left text-xs font-medium",
                      idx === qualityIdx
                        ? "bg-[#e50914] text-white"
                        : "text-zinc-300 hover:bg-[#2a2a2a]"
                    )}
                  >
                    {s.quality}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
