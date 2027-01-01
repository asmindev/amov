import { API_CONFIG } from "@/core/config/api.config"
import { PLAYER_CONFIG } from "@/core/config/player.config"
import { httpJson } from "@/core/http/http-client"
import {
  decryptorProvidersResponseSchema,
  decryptorSourcesResponseSchema,
} from "@/domain/schemas/decryptor.schema"
import type { DecryptorSourcesResponse } from "@/domain/types/player.types"

export interface FetchSourcesParams {
  tmdbId: string
  mediaType: "movie" | "tv"
  title: string
  originalTitle?: string
  provider: string
  year?: string
  imdbId?: string
  seasonId?: number
  episodeId?: number
}

export const decryptorService = {
  async getProviders(signal?: AbortSignal): Promise<string[]> {
    try {
      const raw = await httpJson<unknown>(
        `${API_CONFIG.decryptorBaseUrl}/providers`,
        { timeoutMs: 8_000, signal }
      )
      const parsed = decryptorProvidersResponseSchema.parse(raw)
      return parsed.providers.length > 0
        ? parsed.providers
        : [...PLAYER_CONFIG.defaultProviders]
    } catch {
      return [...PLAYER_CONFIG.defaultProviders]
    }
  },

  async getSources(
    params: FetchSourcesParams,
    signal?: AbortSignal
  ): Promise<DecryptorSourcesResponse> {
    const raw = await httpJson<unknown>(
      `${API_CONFIG.decryptorBaseUrl}/sources`,
      {
        params: {
          tmdbId: params.tmdbId,
          mediaType: params.mediaType,
          title: params.title,
          originalTitle: params.originalTitle,
          provider: params.provider,
          year: params.year,
          imdbId: params.imdbId,
          seasonId: params.seasonId,
          episodeId: params.episodeId,
        },
        timeoutMs: API_CONFIG.sourceTimeoutMs,
        signal,
      }
    )
    return decryptorSourcesResponseSchema.parse(raw)
  },

  buildProxyUrl(
    targetUrl: string,
    opts?: {
      imdbId?: string
      season?: number
      episode?: number
      headers?: Record<string, string> | null
    }
  ): string {
    const u = new URL(`${API_CONFIG.decryptorBaseUrl}/proxy`)
    u.searchParams.set("url", targetUrl)
    if (opts?.imdbId) u.searchParams.set("imdbId", opts.imdbId)
    if (opts?.season) u.searchParams.set("season", String(opts.season))
    if (opts?.episode) u.searchParams.set("episode", String(opts.episode))
    if (opts?.headers && Object.keys(opts.headers).length > 0) {
      u.searchParams.set("headers", JSON.stringify(opts.headers))
    }
    return u.toString()
  },
}
