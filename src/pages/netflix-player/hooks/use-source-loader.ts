import { useEffect, useRef, type RefObject } from "react"
import Hls from "hls.js"
import * as dashjs from "dashjs"
import type { StreamSource } from "@/api/decryptor.api"
import { DECRYPTOR_URL } from "@/lib/config"
import { getSavedTimestamp } from "../helpers/get-saved-timestamp"
import type { PlaybackActions } from "../controller/use-player-controller"

export interface StreamError {
  type: "network" | "media" | "source" | "unknown"
  message: string
  details?: string
}

interface UseSourceLoaderOpts {
  videoRef: RefObject<HTMLVideoElement | null>
  hlsRef: RefObject<Hls | null>
  actions: Pick<PlaybackActions, "dispatch">
  sources: StreamSource[]
  selectedQuality: number
  selectedAudioTrack?: number
  retryKey: number
  mediaType: "movie" | "tv"
  movieId: number
  imdbId?: string
  season?: number
  episode?: number
}

/**
 * Combined HLS + DASH source loader.
 *
 * Ports the instantiation logic from use-hls-loader and use-dash-loader
 * (config preserved as-is) but reports failures through the reducer via
 * `actions.dispatch` instead of `onError` callbacks:
 * - fatal HLS errors / DASH errors -> STREAM_ERROR
 * - non-fatal FRAG_LOAD_ERROR -> INCR_NETWORK_ERROR
 * - fresh stream metadata -> SET_STREAMS
 *
 * The effect re-runs when the selected quality, retry key, or source list
 * changes; `sources` must be referentially stable for providers that
 * refetch in place.
 */
export function useSourceLoader({
  videoRef,
  hlsRef,
  actions,
  sources,
  selectedQuality,
  selectedAudioTrack = -1,
  retryKey,
  mediaType,
  movieId,
  imdbId,
  season,
  episode,
}: UseSourceLoaderOpts) {
  const dispatchRef = useRef(actions.dispatch)

  // Sync the dispatch ref on every render (actions object identity is stable,
  // but keep the pattern consistent with the other rewired hooks).
  useEffect(() => {
    dispatchRef.current = actions.dispatch
  })

  useEffect(() => {
    const hls = hlsRef.current
    if (hls && selectedAudioTrack >= 0 && hls.audioTrack !== selectedAudioTrack) {
      hls.audioTrack = selectedAudioTrack
    }
  }, [hlsRef, selectedAudioTrack])

  // Track which media stream (episode) is loaded so we can reset the
  // tracker when a TV episode changes while the player stays mounted.
  const loadedStreamKeyRef = useRef<string | null>(null)

  useEffect(() => {
    const video = videoRef.current
    if (!video || sources.length === 0) return
    const sourceObj = sources[selectedQuality]
    const src = sourceObj?.url
    if (!src) return

    const savedTs = getSavedTimestamp(mediaType, movieId, season, episode)
    const streamKey = `${mediaType}:${movieId}:${season ?? ""}:${episode ?? ""}`
    if (loadedStreamKeyRef.current !== streamKey) {
      const isFirstLoad = loadedStreamKeyRef.current === null
      loadedStreamKeyRef.current = streamKey
      if (!isFirstLoad) {
        dispatchRef.current({
          type: "RESET_STREAM_PROGRESS",
          time: savedTs > 30 ? savedTs : 0,
        })
      }
    }

    const buildProxyUrl = (targetUrl: string) => {
      let pUrl = `${DECRYPTOR_URL}/proxy?url=${encodeURIComponent(targetUrl)}`
      if (imdbId) pUrl += `&imdbId=${encodeURIComponent(imdbId)}`
      if (season) pUrl += `&season=${season}`
      if (episode) pUrl += `&episode=${episode}`
      if (sourceObj?.headers) {
        pUrl += `&headers=${encodeURIComponent(typeof sourceObj.headers === "string" ? sourceObj.headers : JSON.stringify(sourceObj.headers))}`
      }
      return pUrl
    }

    const isHls = src.includes(".m3u8") || sourceObj?.type === "hls"
    const isDash = src.includes(".mpd") || sourceObj?.type === "dash"

    if (isDash && !(Hls.isSupported() && isHls)) {
      // ── DASH path (preserved from use-dash-loader) ──
      const proxiedUrl = buildProxyUrl(src)

      const player = dashjs.MediaPlayer().create()
      player.initialize(video, proxiedUrl, true)
      if (savedTs > 30) {
        player.seek(savedTs)
      }
      player.on(dashjs.MediaPlayer.events.ERROR, (e: dashjs.ErrorEvent) => {
        console.warn("DASH playback error:", e)
        dispatchRef.current({
          type: "STREAM_ERROR",
          error: {
            type: "media",
            message: "DASH playback error",
            details:
              (e as { message?: string })?.message ?? "Unknown DASH error",
          },
        })
      })

      return () => {
        player.reset()
      }
    }

    hlsRef.current?.destroy()
    hlsRef.current = null
    dispatchRef.current({ type: "SET_AUDIO_TRACKS", tracks: [], selected: -1 })

    if (Hls.isSupported() && isHls) {
      // hls.js natively keeps `maxBufferLength` seconds ahead; when the
      // buffered window is about to run out it fetches the next segments
      // automatically — frontend-owned lookahead, no manual prefetch needed.
      const hls = new Hls({
        enableWorker: true,
        startFragPrefetch: true,
        maxBufferLength: 300,
        maxMaxBufferLength: 600,
        maxBufferSize: 200 * 1000 * 1000,
        backBufferLength: 30,
        maxBufferHole: 0.5,
        fragLoadingTimeOut: 60000,
        fragLoadingMaxRetry: 6,
        fragLoadingRetryDelay: 500,
        manifestLoadingTimeOut: 10000,
        levelLoadingTimeOut: 10000,
        // Tolerate brief 1-2s buffering spikes without immediately dropping quality.
        abrEwmaFastVoD: 15,
        abrEwmaSlowVoD: 30,
        abrEwmaDefaultEstimate: 5_000_000,
        maxStarvationDelay: 12,
        maxLoadingDelay: 12,
        startPosition: savedTs > 30 ? savedTs : -1,
        xhrSetup: (xhr, url) => {
          // Playlist rewrite on the proxy already turned every segment into
          // `/proxy?url=https://cdn/...&imdbId=...`. Don't re-wrap it.
          if (url.includes("/proxy?url=")) {
            const proxyPath = url.slice(url.indexOf("/proxy?url="))
            xhr.open("GET", `${DECRYPTOR_URL}${proxyPath}`, true)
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
          // Only CDN-absolute URLs need proxying; bare relative paths from
          // a non-proxied manifest are resolved against the page. No
          // currentRemoteBase tracking is needed because the proxy's HLS
          // rewrite already produces absolute proxied URLs.
          if (!url.startsWith("http")) {
            try {
              targetUrl = new URL(url, src).toString()
            } catch {
              targetUrl = url
            }
          }

          const proxyUrl = buildProxyUrl(targetUrl)
          xhr.open("GET", proxyUrl, true)

          xhr.addEventListener("load", () => {
            if (xhr.status >= 500 || xhr.status === 403 || xhr.status === 404) {
              console.warn(
                `[Proxy Loader] Received HTTP ${xhr.status} from proxy for URL: ${targetUrl}`
              )
            }
          })
        },
      })

      let networkErrorCount = 0
      const MAX_NETWORK_ERRORS = 2
      let mediaErrorRecoveries = 0
      let lastMediaRecoveryAt = 0

      hls.on(Hls.Events.ERROR, (_event, data) => {
        const statusCode = data.response?.code ?? 0
        const isTimeoutOrBadGateway =
          statusCode === 504 || statusCode === 502 || statusCode === 500

        if (data.fatal) {
          switch (data.type) {
            case Hls.ErrorTypes.NETWORK_ERROR:
              networkErrorCount++
              if (networkErrorCount >= MAX_NETWORK_ERRORS) {
                dispatchRef.current({
                  type: "STREAM_ERROR",
                  error: {
                    type: "network",
                    message: isTimeoutOrBadGateway
                      ? "CDN Gateway Timeout (504)"
                      : "Stream unreachable",
                    details: isTimeoutOrBadGateway
                      ? `Server mirror timeout (HTTP ${statusCode}). Switching to alternative provider...`
                      : `CDN returned errors after ${MAX_NETWORK_ERRORS} attempts. The source may be offline.`,
                  },
                })
                hls.destroy()
              } else {
                hls.startLoad()
              }
              break
            case Hls.ErrorTypes.MEDIA_ERROR: {
              const now = Date.now()
              if (now - lastMediaRecoveryAt > 10_000) {
                mediaErrorRecoveries = 0
              }
              if (mediaErrorRecoveries < 2) {
                mediaErrorRecoveries++
                lastMediaRecoveryAt = now
                if (mediaErrorRecoveries === 2) {
                  hls.swapAudioCodec()
                }
                hls.recoverMediaError()
              } else {
                dispatchRef.current({
                  type: "STREAM_ERROR",
                  error: {
                    type: "media",
                    message: "Playback error",
                    details:
                      data.details ?? "The media format could not be decoded.",
                  },
                })
                hls.destroy()
              }
              break
            }
            default:
              dispatchRef.current({
                type: "STREAM_ERROR",
                error: {
                  type: "unknown",
                  message: "Stream error",
                  details: data.details,
                },
              })
              hls.destroy()
              break
          }
        } else if (
          data.type === Hls.ErrorTypes.NETWORK_ERROR &&
          data.details === Hls.ErrorDetails.FRAG_LOAD_ERROR
        ) {
          dispatchRef.current({ type: "INCR_NETWORK_ERROR" })
        }
      })

      const syncAudioTracks = () => {
        const tracks = (hls.audioTracks ?? []).map((t, idx) => ({
          id: idx,
          name: t.name || t.lang || `Audio ${idx + 1}`,
          lang: t.lang,
          default: t.default,
        }))
        dispatchRef.current({
          type: "SET_AUDIO_TRACKS",
          tracks,
          selected: hls.audioTrack,
        })
      }

      hls.on(Hls.Events.AUDIO_TRACKS_UPDATED, syncAudioTracks)
      hls.on(Hls.Events.AUDIO_TRACK_SWITCHED, (_event, data) => {
        dispatchRef.current({ type: "SET_AUDIO_TRACK", index: data.id })
      })

      hls.loadSource(src)
      hls.attachMedia(video)
      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        syncAudioTracks()
        void video.play().catch(() => {})
      })
      hlsRef.current = hls
    } else {
      // ── Plain video fallback (non-HLS / unsupported) ──
      const proxiedUrl = src.startsWith("http") ? buildProxyUrl(src) : src

      video.src = proxiedUrl

      if (savedTs > 30) {
        video.addEventListener(
          "loadedmetadata",
          () => {
            video.currentTime = savedTs
          },
          { once: true }
        )
      }
      void video.play().catch(() => {})
    }

    return () => {
      hlsRef.current?.destroy()
      hlsRef.current = null
    }
  }, [sources, selectedQuality, retryKey, movieId]) // eslint-disable-line react-hooks/exhaustive-deps
}
