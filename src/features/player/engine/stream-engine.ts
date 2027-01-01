import Hls from "hls.js"
import * as dashjs from "dashjs"
import { API_CONFIG } from "@/core/config/api.config"
import { PLAYER_CONFIG } from "@/core/config/player.config"
import type { AudioTrackItem, PlayerError, StreamSource } from "@/domain/types/player.types"
import { decryptorService } from "@/services/decryptor/decryptor.service"

export interface StreamEngineCallbacks {
  onAudioTracks: (tracks: AudioTrackItem[], selected: number) => void
  onAudioTrackSwitched: (index: number) => void
  onError: (err: PlayerError) => void
  onReady: () => void
}

export interface StreamEngineHandle {
  setAudioTrack: (index: number) => void
  destroy: () => void
}

export function attachStreamEngine(
  video: HTMLVideoElement,
  source: StreamSource,
  meta: { imdbId?: string; season?: number; episode?: number; startTime?: number },
  callbacks: StreamEngineCallbacks
): StreamEngineHandle {
  const buildProxy = (url: string) =>
    decryptorService.buildProxyUrl(url, {
      imdbId: meta.imdbId,
      season: meta.season,
      episode: meta.episode,
      headers: source.headers,
    })

  const src = source.url
  const isDash = source.type === "dash" || src.toLowerCase().includes(".mpd")
  const isHls =
    !isDash &&
    (source.type === "hls" ||
      src.toLowerCase().includes(".m3u8") ||
      src.includes("/pl/") ||
      src.includes("/plp/"))

  const startPos =
    meta.startTime && meta.startTime > PLAYER_CONFIG.resumeThresholdSec
      ? meta.startTime
      : -1

  if (isDash) {
    const player = dashjs.MediaPlayer().create()
    const proxiedMpd = src.startsWith("http") ? buildProxy(src) : src
    player.initialize(video, proxiedMpd, true)
    if (startPos > 0) player.seek(startPos)

    player.on(dashjs.MediaPlayer.events.ERROR, (e: unknown) => {
      callbacks.onError({
        type: "media",
        message: "DASH playback error",
        details: (e as { message?: string })?.message ?? "Unknown DASH error",
      })
    })
    callbacks.onReady()

    return {
      setAudioTrack: () => {},
      destroy: () => player.reset(),
    }
  }

  if (Hls.isSupported() && isHls) {
    const hls = new Hls({
      ...PLAYER_CONFIG.hls,
      startPosition: startPos,
      xhrSetup: (xhr, url) => {
        if (url.includes("/proxy?url=")) {
          const proxyPath = url.slice(url.indexOf("/proxy?url="))
          xhr.open("GET", `${API_CONFIG.decryptorBaseUrl}${proxyPath}`, true)
          if (
            proxyPath.includes(".m3u8") ||
            /\/playlist\.[a-z0-9]+(?:[&#?]|$)/i.test(
              decodeURIComponent(proxyPath)
            )
          ) {
            xhr.setRequestHeader("Cache-Control", "no-cache")
          }
          return
        }

        let targetUrl = url
        if (!url.startsWith("http")) {
          try {
            targetUrl = new URL(url, src).toString()
          } catch {
            targetUrl = url
          }
        }
        xhr.open("GET", buildProxy(targetUrl), true)
      },
    })

    let networkErrorCount = 0
    let mediaErrorRecoveries = 0
    let lastMediaRecoveryAt = 0

    hls.on(Hls.Events.ERROR, (_event, data) => {
      if (!data.fatal) return
      const statusCode = data.response?.code ?? 0

      if (data.type === Hls.ErrorTypes.NETWORK_ERROR) {
        networkErrorCount++
        if (networkErrorCount >= PLAYER_CONFIG.maxNetworkErrors) {
          callbacks.onError({
            type: "network",
            message:
              statusCode === 502 || statusCode === 504
                ? `CDN Gateway Error (${statusCode})`
                : "Stream unreachable",
            details: `Failed after ${networkErrorCount} attempts.`,
          })
          hls.destroy()
        } else {
          hls.startLoad()
        }
        return
      }

      if (data.type === Hls.ErrorTypes.MEDIA_ERROR) {
        const now = Date.now()
        if (now - lastMediaRecoveryAt > PLAYER_CONFIG.mediaRecoveryWindowMs) {
          mediaErrorRecoveries = 0
        }
        if (mediaErrorRecoveries < PLAYER_CONFIG.maxMediaErrorRecoveries) {
          mediaErrorRecoveries++
          lastMediaRecoveryAt = now
          if (mediaErrorRecoveries === 2) hls.swapAudioCodec()
          hls.recoverMediaError()
        } else {
          callbacks.onError({
            type: "media",
            message: "Playback decode error",
            details: data.details ?? "The media format could not be decoded.",
          })
          hls.destroy()
        }
        return
      }

      callbacks.onError({
        type: "unknown",
        message: "Stream error",
        details: data.details,
      })
      hls.destroy()
    })

    const syncAudio = () => {
      const tracks: AudioTrackItem[] = (hls.audioTracks ?? []).map((t, i) => ({
        id: i,
        name: t.name || t.lang || `Audio ${i + 1}`,
        lang: t.lang,
        default: t.default,
      }))
      callbacks.onAudioTracks(tracks, hls.audioTrack)
    }

    hls.on(Hls.Events.AUDIO_TRACKS_UPDATED, syncAudio)
    hls.on(Hls.Events.AUDIO_TRACK_SWITCHED, (_e, d) =>
      callbacks.onAudioTrackSwitched(d.id)
    )
    hls.on(Hls.Events.MANIFEST_PARSED, () => {
      syncAudio()
      callbacks.onReady()
      void video.play().catch(() => {})
    })

    hls.loadSource(src)
    hls.attachMedia(video)

    return {
      setAudioTrack: (idx) => {
        hls.audioTrack = idx
      },
      destroy: () => hls.destroy(),
    }
  }

  // Native fallback (MP4 / Safari HLS)
  video.src = src.startsWith("http") ? buildProxy(src) : src
  if (startPos > 0) {
    video.addEventListener(
      "loadedmetadata",
      () => {
        video.currentTime = startPos
      },
      { once: true }
    )
  }
  const onNativeError = () => {
    callbacks.onError({
      type: "media",
      message: "Native playback error",
      details: video.error?.message || "Failed to load stream",
    })
  }
  video.addEventListener("error", onNativeError)
  void video.play().catch(() => {})
  callbacks.onReady()

  return {
    setAudioTrack: () => {},
    destroy: () => {
      video.removeEventListener("error", onNativeError)
      video.removeAttribute("src")
      video.load()
    },
  }
}
