import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { useNavigate } from "@tanstack/react-router"
import { PLAYER_CONFIG } from "@/core/config/player.config"
import { getMaturityLabel } from "@/domain/helpers/media-badges"
import { resolveApiTitles } from "@/domain/helpers/title-latin"
import { pickTmdbLogoUrl } from "@/domain/helpers/tmdb-image"
import type { MediaType } from "@/domain/types/media.types"
import type { AudioTrackItem, PlayerError } from "@/domain/types/player.types"
import { decryptorQueries } from "@/services/decryptor/decryptor.queries"
import { subtitleService } from "@/services/subtitles/subtitle.service"
import { tmdbQueries } from "@/services/tmdb/tmdb.queries"
import { useLibraryStore } from "@/state/library.store"
import { usePreferencesStore } from "@/state/preferences.store"
import {
  attachStreamEngine,
  type StreamEngineHandle,
} from "../engine/stream-engine"
import { useSubtitleController } from "../subtitles/use-subtitle-controller"

export type PlayerMenu =
  | "provider"
  | "quality"
  | "audioSub"
  | "episodes"
  | "speed"
  | null

export interface SeekFeedbackState {
  direction: "backward" | "forward"
  seconds: number
  nonce: number
}

interface UsePlayerControllerParams {
  mediaType: MediaType
  id: string
  season?: number
  episode?: number
}

export function usePlayerController({
  mediaType,
  id,
  season,
  episode,
}: UsePlayerControllerParams) {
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
  const subBold = usePreferencesStore((s) => s.subBold)
  const setSubOffset = usePreferencesStore((s) => s.setSubOffset)
  const setSubSize = usePreferencesStore((s) => s.setSubSize)
  const setSubBg = usePreferencesStore((s) => s.setSubBg)
  const setSubBold = usePreferencesStore((s) => s.setSubBold)
  const resetSubtitleStyle = usePreferencesStore((s) => s.resetSubtitleStyle)

  const saveProgress = useLibraryStore((s) => s.saveProgress)
  const getProgress = useLibraryStore((s) => s.getProgress)

  const detailQuery = useQuery(tmdbQueries.detail(mediaType, id))
  const providersQuery = useQuery(decryptorQueries.providers())
  const providers = useMemo(
    () => providersQuery.data ?? [],
    [providersQuery.data]
  )

  const [manualProvider, setManualProvider] = useState<string | null>(null)
  const activeProvider =
    manualProvider && providers.includes(manualProvider)
      ? manualProvider
      : providers.includes(preferredProvider)
        ? preferredProvider
        : (providers[0] ?? "")
  const providerIdx = Math.max(0, providers.indexOf(activeProvider))

  const detail = detailQuery.data
  const title = detail?.title || detail?.name || "Loading..."
  const { englishTitle: apiEnglishTitle, originalTitle: apiOriginalTitle } =
    useMemo(() => resolveApiTitles(detail), [detail])
  const year = (detail?.release_date || detail?.first_air_date || "").slice(0, 4)
  const imdbId = detail?.imdb_id || detail?.external_ids?.imdb_id || ""

  const seasons = useMemo(
    () => (detail?.seasons ?? []).filter((s) => s.season_number > 0),
    [detail?.seasons]
  )
  const [drawerSeasonOverride, setDrawerSeasonOverride] = useState<
    number | null
  >(null)
  const drawerSeason = drawerSeasonOverride ?? season ?? 1

  const seasonQuery = useQuery({
    ...tmdbQueries.season(id, drawerSeason),
    enabled: mediaType === "tv" && seasons.length > 0,
  })

  const sourcesQuery = useQuery({
    ...decryptorQueries.sources({
      tmdbId: id,
      mediaType,
      title: apiEnglishTitle || title,
      originalTitle: apiOriginalTitle || apiEnglishTitle || title,
      provider: activeProvider,
      year,
      imdbId,
      seasonId: season,
      episodeId: episode,
    }),
    enabled: Boolean(detail) && Boolean(activeProvider),
  })

  const canFetchSubsource =
    Boolean(detail) &&
    /^\d{4}$/.test(year) &&
    /^\d+$/.test(id) &&
    /^tt\d+$/.test(imdbId)

  const subsourceQuery = useQuery({
    queryKey: ["subsource", id, imdbId, year, season, episode],
    queryFn: ({ signal }) =>
      subtitleService.searchSubsource(
        {
          tmdbId: id,
          imdbId,
          title: apiEnglishTitle || title,
          year,
          season,
          episode,
        },
        signal
      ),
    enabled: canFetchSubsource,
    staleTime: 1000 * 60 * 15,
    retry: false,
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
  const [playbackRate, setPlaybackRate] = useState(1)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [uiVisible, setUiVisible] = useState(true)
  const [hoverTime, setHoverTime] = useState<number | null>(null)
  const [hoverX, setHoverX] = useState(0)
  const [openMenu, setOpenMenu] = useState<PlayerMenu>(null)
  const [streamError, setStreamError] = useState<PlayerError | null>(null)
  const [seekFeedback, setSeekFeedback] = useState<SeekFeedbackState | null>(
    null
  )
  const seekFeedbackTimerRef = useRef<number | null>(null)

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
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement))
    document.addEventListener("fullscreenchange", onFsChange)
    return () => document.removeEventListener("fullscreenchange", onFsChange)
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
            setManualProvider(providers[providerIdx + 1])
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
    providers,
    getProgress,
  ])

  useEffect(() => {
    if (sourcesQuery.isError && providerIdx + 1 < providers.length) {
      const nextProvider = providers[providerIdx + 1]
      const t = setTimeout(() => {
        setQualityIdx(0)
        setManualProvider(nextProvider)
      }, 250)
      return () => clearTimeout(t)
    }
  }, [sourcesQuery.isError, providerIdx, providers])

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

  const seekBy = useCallback(
    (deltaSeconds: number) => {
      const v = videoRef.current
      if (!v) return
      const maxTime =
        Number.isFinite(v.duration) && v.duration > 0 ? v.duration : Infinity
      const nextTime = Math.min(maxTime, Math.max(0, v.currentTime + deltaSeconds))
      v.currentTime = nextTime
      setCurrentTime(nextTime)

      const direction = deltaSeconds < 0 ? "backward" : "forward"
      const step = Math.abs(Math.round(deltaSeconds))
      setSeekFeedback((prev) => ({
        direction,
        seconds: prev && prev.direction === direction ? prev.seconds + step : step,
        nonce: (prev?.nonce ?? 0) + 1,
      }))

      if (seekFeedbackTimerRef.current) {
        window.clearTimeout(seekFeedbackTimerRef.current)
      }
      seekFeedbackTimerRef.current = window.setTimeout(() => {
        setSeekFeedback(null)
        seekFeedbackTimerRef.current = null
      }, 750)
    },
    []
  )

  useEffect(() => {
    return () => {
      if (seekFeedbackTimerRef.current) {
        window.clearTimeout(seekFeedbackTimerRef.current)
      }
    }
  }, [])

  const toggleMute = useCallback(() => {
    const v = videoRef.current
    if (!v) return
    v.muted = !v.muted
    setMuted(v.muted)
  }, [])

  const changeVolume = useCallback((val: number) => {
    const v = videoRef.current
    if (v) {
      v.volume = val
      v.muted = val === 0
    }
    setVolume(val)
    setMuted(val === 0)
  }, [])

  const changePlaybackRate = useCallback((rate: number) => {
    const v = videoRef.current
    if (v) v.playbackRate = rate
    setPlaybackRate(rate)
    setOpenMenu(null)
  }, [])

  const toggleFullscreen = useCallback(() => {
    const el = containerRef.current
    if (!el) return
    if (document.fullscreenElement) void document.exitFullscreen()
    else void el.requestFullscreen()
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return
      }
      if (e.code === "Space" || e.key.toLowerCase() === "k") {
        e.preventDefault()
        togglePlay()
        showUiTemporarily()
      } else if (e.key.toLowerCase() === "f") {
        e.preventDefault()
        toggleFullscreen()
      } else if (e.key.toLowerCase() === "m") {
        e.preventDefault()
        toggleMute()
        showUiTemporarily()
      } else if (e.key === "ArrowRight") {
        e.preventDefault()
        seekBy(5)
      } else if (e.key === "ArrowLeft") {
        e.preventDefault()
        seekBy(-5)
      } else if (e.key === "Escape") {
        setOpenMenu(null)
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [togglePlay, toggleFullscreen, toggleMute, seekBy, showUiTemporarily])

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

  const handleTimelineHover = (clientX: number) => {
    if (!timelineRef.current || !duration) return
    const rect = timelineRef.current.getBoundingClientRect()
    const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width))
    setHoverTime(ratio * duration)
    setHoverX(clientX - rect.left)
  }

  const goBackToDetail = () => {
    void navigate({
      to: "/movie/$movieId",
      params: { movieId: id },
      search: { type: mediaType },
      replace: true,
    })
  }

  const selectEpisode = (nextSeason: number, nextEpisode: number) => {
    setOpenMenu(null)
    setDrawerSeasonOverride(null)
    setStreamError(null)
    setBuffering(true)
    setQualityIdx(0)
    void navigate({
      to: "/watch/$mediaType/$id",
      params: { mediaType: "tv", id },
      search: { s: nextSeason, e: nextEpisode },
      replace: true,
    })
  }

  const episodes = seasonQuery.data?.episodes ?? []
  const currentEpisodeObj =
    mediaType === "tv" && episode
      ? episodes.find((ep) => ep.episode_number === episode)
      : undefined
  const nextEpisodeObj =
    mediaType === "tv" && episode
      ? episodes.find((ep) => ep.episode_number === episode + 1)
      : undefined

  return {
    videoRef,
    containerRef,
    timelineRef,
    detail,
    title,
    logoUrl: pickTmdbLogoUrl(detail?.images?.logos),
    year,
    rating: detail?.vote_average ?? 0,
    maturity: detail ? getMaturityLabel(detail.adult) : undefined,
    genres: (detail?.genres ?? []).map((g) => g.name),
    overview: currentEpisodeObj?.overview || detail?.overview || "",
    providers,
    providerIdx,
    activeProvider,
    sources,
    sourcesLoading: providersQuery.isLoading || sourcesQuery.isLoading,
    activeSource,
    qualityIdx,
    subtitles,
    selectedSubUrl,
    isFetchingExternalSubs: subsourceQuery.isFetching,
    fetchExternalSubtitles: () => {
      void subsourceQuery.refetch()
    },
    activeCues,
    subSize,
    subBg,
    subFont,
    subLineHeight,
    subOffset,
    subMargin,
    subBold,
    audioTracks,
    selectedAudio,
    seasons,
    drawerSeason,
    episodes,
    episodesLoading: seasonQuery.isLoading,
    currentEpisodeTitle: currentEpisodeObj?.name,
    nextEpisodeNumber: nextEpisodeObj?.episode_number,
    playing,
    buffering,
    currentTime,
    duration,
    bufferedPct,
    progressPct: duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0,
    volume,
    muted,
    playbackRate,
    isFullscreen,
    uiVisible,
    hoverTime,
    hoverX,
    openMenu,
    streamError,
    seekFeedback,
    setPlaying,
    setBuffering,
    setCurrentTime,
    setDuration,
    setBufferedPct,
    setHoverTime,
    setOpenMenu,
    setDrawerSeason: setDrawerSeasonOverride,
    setSelectedSubUrl,
    setSubOffset,
    setSubSize,
    setSubBg,
    setSubBold,
    resetSubtitleStyle,
    showUiTemporarily,
    togglePlay,
    seekBy,
    toggleMute,
    changeVolume,
    changePlaybackRate,
    toggleFullscreen,
    handleTimelineSeek,
    handleTimelineHover,
    goBackToDetail,
    selectEpisode,
    selectProvider: (idx: number) => {
      const p = providers[idx]
      if (!p) return
      setManualProvider(p)
      setQualityIdx(0)
      setPreferredProvider(p)
      setStreamError(null)
      setOpenMenu(null)
    },
    selectQuality: (idx: number) => {
      setQualityIdx(idx)
      setOpenMenu(null)
    },
    selectAudioTrack: (trackId: number) => {
      engineRef.current?.setAudioTrack(trackId)
      setSelectedAudio(trackId)
    },
    retryStream: () => {
      setStreamError(null)
      setQualityIdx(0)
      setManualProvider(providers[0] ?? null)
    },
  }
}
