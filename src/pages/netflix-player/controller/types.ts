import type { StreamSource, StreamSubtitle } from "@/api/decryptor.api"
import type { DecryptorProvider } from "@/lib/config"
import type { ParsedCue } from "../hooks/use-subtitle-engine"
import type { StreamError } from "../hooks/use-source-loader"

export interface AudioTrackItem {
  id: number
  name: string
  lang?: string
  default?: boolean
}

export interface PlaybackState {
  // Core
  playing: boolean
  currentTime: number
  duration: number
  bufferedRanges: { start: number; end: number }[]
  volume: number
  muted: boolean
  playbackRate: number

  // Loading
  buffering: boolean
  isFetchingProvider: boolean
  streamError: StreamError | null
  networkErrorCount: number
  retryKey: number

  // Quality & source
  selectedQuality: number
  providerIndex: number
  audioTracks: AudioTrackItem[]
  selectedAudioTrack: number

  // Subtitles
  selectedSub: string | null
  currentCues: ParsedCue[]
  vttUrl: string | null
  subError: boolean

  // UI
  uiVisible: boolean
  mobileSkipVisible: boolean
  openMenu: "settings" | "provider" | "episodes" | null
  hoverX: number | null
  isDragging: boolean
  showVolSlider: boolean
  skipIndicator: { type: "forward" | "backward"; id: number } | null

  // Fullscreen
  fullscreen: boolean
  iosNativeFullscreen: boolean

  // Source metadata
  sources: StreamSource[]
  subtitles: StreamSubtitle[]
  allProviders: readonly string[]
  provider: DecryptorProvider
}

export type PlaybackAction =
  | { type: "PLAY" }
  | { type: "PAUSE" }
  | { type: "TIMEUPDATE"; time: number }
  | { type: "DURATION"; duration: number }
  | { type: "BUFFERED"; ranges: { start: number; end: number }[] }
  | { type: "VOLUME_CHANGE"; volume: number; muted: boolean }
  | { type: "BUFFERING"; buffering: boolean }
  | { type: "STREAM_ERROR"; error: StreamError | null }
  | { type: "SET_QUALITY"; index: number }
  | { type: "SET_AUDIO_TRACKS"; tracks: AudioTrackItem[]; selected: number }
  | { type: "SET_AUDIO_TRACK"; index: number }
  | { type: "SET_SUB"; url: string | null }
  | { type: "SET_CUES"; cues: ParsedCue[] }
  | { type: "SET_VTT"; url: string | null }
  | { type: "SET_SUB_ERROR"; error: boolean }
  | { type: "SET_MENU"; open: "settings" | "provider" | "episodes" | null }
  | { type: "SET_HOVER"; x: number | null }
  | { type: "SET_DRAGGING"; dragging: boolean }
  | { type: "SET_VOL_SLIDER"; show: boolean }
  | { type: "SHOW_UI"; visible: boolean }
  | {
      type: "SKIP_INDICATOR"
      indicator: { type: "forward" | "backward"; id: number } | null
    }
  | {
      type: "SET_STREAMS"
      sources: StreamSource[]
      subtitles: StreamSubtitle[]
    }
  | {
      type: "SET_FULLSCREEN"
      fullscreen: boolean
      iosNativeFullscreen: boolean
    }
  | { type: "INCR_RETRY" }
  | { type: "INCR_NETWORK_ERROR" }
  | { type: "SET_PLAYBACK_RATE"; rate: number }
  | { type: "SET_PROVIDER_INDEX"; index: number }
  | { type: "SET_FETCHING_PROVIDER"; fetching: boolean }
  | { type: "SET_ALL_PROVIDERS"; providers: readonly string[] }
  | { type: "SET_PROVIDER"; provider: DecryptorProvider }
  | { type: "SET_MOBILE_SKIP_VISIBLE"; visible: boolean }
  | { type: "RESET_STREAM_PROGRESS"; time: number }

import type { TvSeason } from "@/types/movie.types"

export interface WatchpartyPlayerProps {
  roomId: string
  roomSlug: string
  userId: string
  displayName?: string
}

export interface PlayerShellProps {
  sources: StreamSource[]
  subtitles: StreamSubtitle[]
  movieId: number
  movieTitle: string
  originalTitle?: string
  movieYear: string
  poster?: string
  provider: DecryptorProvider
  providerIndex: number
  allProviders: readonly string[]
  onProviderChange: (index: number) => void
  onRefetchCurrentProvider?: () => void
  isFetchingProvider: boolean
  imdbId?: string
  movieOverview?: string
  popularity?: number
  voteAverage?: number
  logoPath?: string | null
  mediaType?: "movie" | "tv"
  season?: number
  episode?: number
  seasons?: TvSeason[]
  watchparty?: WatchpartyPlayerProps
}

// Backward compatibility alias during refactor
export type HlsPlayerProps = PlayerShellProps

export interface InitialPlaybackState {
  savedProgress: { timestamp: number; duration: number } | null
  sources: StreamSource[]
  subtitles: StreamSubtitle[]
  provider: DecryptorProvider
  providerIndex: number
  allProviders: readonly string[]
}
