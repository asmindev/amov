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
  const [volume, setVolume] = useState(1)
  const [muted, setMuted] = useState(false)
  const [uiVisible, setUiVisible] = useState(true)
  const [openMenu, setOpenMenu] = useState<
    "provider" | "quality" | "audio" | "subtitles" | null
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
    }, 3200)
  }, [])

  // Attach decoupled stream engine whenever activeSource changes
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

  // Auto-advance provider if /sources returns 404/empty
  useEffect(() => {
    if (sourcesQuery.isError && providerIdx + 1 < providers.length) {
      const t = setTimeout(() => {
        setQualityIdx(0)
        setProviderIdx((p) => p + 1)
      }, 250)
      return () => clearTimeout(t)
    }
  }, [sourcesQuery.isError, providerIdx, providers.length])

  // Periodic progress save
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
  }, [detail, id, mediaType, title, season, episode, currentTime, duration, saveProgress])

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

  return (
    <div
      ref={containerRef}
      onMouseMove={showUiTemporarily}
      className="relative h-screen w-screen overflow-hidden bg-black select-none"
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
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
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

      {/* ── Buffering / Connecting Overlay ── */}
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

      {/* ── Error Overlay ── */}
      {streamError && (
        <div className="absolute inset-0 z-40 flex flex-col items-center justify-center gap-3 bg-black/85 px-6 text-center">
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
            className="mt-2 rounded-lg bg-[#e50914] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#f6121d]"
          >
            Retry Playback
          </button>
        </div>
      )}

      {/* ── Top Bar ── */}
      <div
        className={cn(
          "absolute inset-x-0 top-0 z-30 flex items-center justify-between bg-gradient-to-b from-black/85 to-transparent px-4 py-4 transition-opacity duration-300 sm:px-6",
          uiVisible ? "opacity-100" : "pointer-events-none opacity-0"
        )}
      >
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() =>
              void navigate({
                to: "/movie/$movieId",
                params: { movieId: id },
                search: { type: mediaType },
              })
            }
            className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur transition hover:bg-white/20"
          >
            <Icon name="arrow_back" size={20} />
          </button>
          <div>
            <h1 className="text-sm font-bold text-white sm:text-base">{title}</h1>
            {mediaType === "tv" && season && episode && (
              <p className="text-xs text-zinc-400">
                Season {season} · Episode {episode}
              </p>
            )}
          </div>
        </div>

        <div className="relative">
          <button
            type="button"
            onClick={() =>
              setOpenMenu((m) => (m === "provider" ? null : "provider"))
            }
            className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-semibold text-white ring-1 ring-white/15 backdrop-blur hover:bg-white/20"
          >
            <Icon name="dns" size={16} />
            {activeProvider}
          </button>
          {openMenu === "provider" && (
            <div className="absolute right-0 mt-2 w-44 rounded-xl border border-white/10 bg-[var(--ds-surface-2)] p-1.5 shadow-2xl">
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
                    "flex w-full items-center justify-between rounded-lg px-3 py-2 text-xs font-medium transition",
                    idx === providerIdx
                      ? "bg-[#e50914] text-white"
                      : "text-zinc-300 hover:bg-white/10"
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

      {/* ── Bottom Controls ── */}
      <div
        className={cn(
          "absolute inset-x-0 bottom-0 z-30 bg-gradient-to-t from-black/90 via-black/55 to-transparent px-4 pt-10 pb-4 transition-opacity duration-300 sm:px-6",
          uiVisible ? "opacity-100" : "pointer-events-none opacity-0"
        )}
      >
        {/* Seekbar */}
        <input
          type="range"
          min={0}
          max={duration || 100}
          value={currentTime}
          onChange={(e) => {
            const t = Number(e.target.value)
            if (videoRef.current) videoRef.current.currentTime = t
            setCurrentTime(t)
          }}
          className="mb-3 h-1.5 w-full cursor-pointer accent-[#e50914]"
        />

        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={togglePlay}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-black transition hover:scale-105"
            >
              <Icon name={playing ? "pause" : "play_arrow"} filled size={24} />
            </button>

            <button
              type="button"
              onClick={() => {
                if (videoRef.current) videoRef.current.currentTime -= 10
              }}
              className="rounded-full p-2 text-zinc-200 hover:bg-white/10"
            >
              <Icon name="replay_10" size={22} />
            </button>

            <button
              type="button"
              onClick={() => {
                if (videoRef.current) videoRef.current.currentTime += 10
              }}
              className="rounded-full p-2 text-zinc-200 hover:bg-white/10"
            >
              <Icon name="forward_10" size={22} />
            </button>

            <button
              type="button"
              onClick={() => {
                const v = videoRef.current
                if (!v) return
                v.muted = !v.muted
                setMuted(v.muted)
              }}
              className="rounded-full p-2 text-zinc-200 hover:bg-white/10"
            >
              <Icon
                name={muted || volume === 0 ? "volume_off" : "volume_up"}
                size={20}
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
              className="hidden w-20 cursor-pointer accent-white sm:block"
            />

            <span className="ml-1 text-xs font-medium text-zinc-300 tabular-nums">
              {formatTimeClock(currentTime)} / {formatTimeClock(duration)}
            </span>
          </div>

          {/* Right Controls */}
          <div className="relative flex items-center gap-1.5">
            {/* Subtitles + Manual Sync */}
            <button
              type="button"
              onClick={() =>
                setOpenMenu((m) => (m === "subtitles" ? null : "subtitles"))
              }
              className={cn(
                "rounded-lg p-2 transition hover:bg-white/10",
                selectedSubUrl ? "text-[#e50914]" : "text-zinc-200"
              )}
            >
              <Icon name="subtitles" size={21} />
            </button>

            {audioTracks.length > 1 && (
              <button
                type="button"
                onClick={() => setOpenMenu((m) => (m === "audio" ? null : "audio"))}
                className="rounded-lg p-2 text-zinc-200 hover:bg-white/10"
              >
                <Icon name="graphic_eq" size={21} />
              </button>
            )}

            {sources.length > 1 && (
              <button
                type="button"
                onClick={() =>
                  setOpenMenu((m) => (m === "quality" ? null : "quality"))
                }
                className="rounded-lg px-2.5 py-1 text-xs font-semibold text-zinc-200 ring-1 ring-white/15 hover:bg-white/10"
              >
                {activeSource?.quality || "Auto"}
              </button>
            )}

            <button
              type="button"
              onClick={toggleFullscreen}
              className="rounded-lg p-2 text-zinc-200 hover:bg-white/10"
            >
              <Icon name="fullscreen" size={22} />
            </button>

            {/* Popover Menus */}
            {openMenu === "subtitles" && (
              <div className="absolute right-0 bottom-12 w-72 rounded-xl border border-white/10 bg-[var(--ds-surface-2)] p-3 shadow-2xl">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-bold text-white">Subtitles</span>
                  <div className="flex items-center gap-1.5 text-xs">
                    <button
                      type="button"
                      onClick={() => setSubOffset(Number((subOffset - 0.5).toFixed(1)))}
                      className="rounded bg-white/10 px-2 py-0.5 text-white hover:bg-white/20"
                    >
                      -0.5s
                    </button>
                    <span className="w-10 text-center text-zinc-300 tabular-nums">
                      {subOffset > 0 ? `+${subOffset}` : subOffset}s
                    </span>
                    <button
                      type="button"
                      onClick={() => setSubOffset(Number((subOffset + 0.5).toFixed(1)))}
                      className="rounded bg-white/10 px-2 py-0.5 text-white hover:bg-white/20"
                    >
                      +0.5s
                    </button>
                  </div>
                </div>
                <div className="max-h-52 space-y-1 overflow-y-auto">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedSubUrl(null)
                      setOpenMenu(null)
                    }}
                    className={cn(
                      "block w-full rounded-lg px-2.5 py-1.5 text-left text-xs",
                      !selectedSubUrl
                        ? "bg-[#e50914] text-white"
                        : "text-zinc-300 hover:bg-white/10"
                    )}
                  >
                    Off
                  </button>
                  {subtitles.map((s) => (
                    <button
                      key={s.url}
                      type="button"
                      onClick={() => {
                        setSelectedSubUrl(s.url)
                        setOpenMenu(null)
                      }}
                      className={cn(
                        "block w-full truncate rounded-lg px-2.5 py-1.5 text-left text-xs",
                        selectedSubUrl === s.url
                          ? "bg-[#e50914] text-white"
                          : "text-zinc-300 hover:bg-white/10"
                      )}
                    >
                      {s.label || s.language || s.lang}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {openMenu === "quality" && (
              <div className="absolute right-0 bottom-12 w-40 rounded-xl border border-white/10 bg-[var(--ds-surface-2)] p-1.5 shadow-2xl">
                {sources.map((s, idx) => (
                  <button
                    key={`${s.quality}-${idx}`}
                    type="button"
                    onClick={() => {
                      setQualityIdx(idx)
                      setOpenMenu(null)
                    }}
                    className={cn(
                      "block w-full rounded-lg px-3 py-1.5 text-left text-xs font-medium",
                      idx === qualityIdx
                        ? "bg-[#e50914] text-white"
                        : "text-zinc-300 hover:bg-white/10"
                    )}
                  >
                    {s.quality}
                  </button>
                ))}
              </div>
            )}

            {openMenu === "audio" && (
              <div className="absolute right-0 bottom-12 w-48 rounded-xl border border-white/10 bg-[var(--ds-surface-2)] p-1.5 shadow-2xl">
                {audioTracks.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      engineRef.current?.setAudioTrack(t.id)
                      setSelectedAudio(t.id)
                      setOpenMenu(null)
                    }}
                    className={cn(
                      "block w-full rounded-lg px-3 py-1.5 text-left text-xs font-medium",
                      t.id === selectedAudio
                        ? "bg-[#e50914] text-white"
                        : "text-zinc-300 hover:bg-white/10"
                    )}
                  >
                    {t.name}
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
