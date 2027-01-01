import { API_CONFIG } from "@/core/config/api.config"
import { PLAYER_CONFIG } from "@/core/config/player.config"
import { AppError } from "@/core/errors/app-error"
import { httpJson } from "@/core/http/http-client"
import { streamSubtitleSchema } from "@/domain/schemas/decryptor.schema"
import type { StreamSubtitle } from "@/domain/types/player.types"
import { z } from "zod"

const subsourceResponseSchema = z.object({
  subtitles: z.array(streamSubtitleSchema).default([]),
})

export const subtitleService = {
  async searchSubsource(
    params: {
      imdbId?: string
      tmdbId?: string
      title?: string
      season?: number
      episode?: number
    },
    signal?: AbortSignal
  ): Promise<StreamSubtitle[]> {
    const raw = await httpJson<unknown>(
      `${API_CONFIG.decryptorBaseUrl}/subsource`,
      {
        params,
        timeoutMs: 12_000,
        signal,
      }
    )
    return subsourceResponseSchema.parse(raw).subtitles
  },

  resolveSubtitleUrl(rawUrl: string): string {
    let url = rawUrl
    if (url.startsWith("/")) {
      url = `${API_CONFIG.decryptorBaseUrl}${url}`
    }
    const needsProxy = PLAYER_CONFIG.subtitleProxyDomains.some((domain) =>
      url.includes(domain)
    )
    if (needsProxy && !url.includes(API_CONFIG.decryptorBaseUrl)) {
      url = `${API_CONFIG.decryptorBaseUrl}/proxy?url=${encodeURIComponent(url)}`
    }
    return url
  },

  async fetchSubtitleText(
    rawUrl: string,
    signal?: AbortSignal
  ): Promise<string> {
    const url = this.resolveSubtitleUrl(rawUrl)
    const res = await fetch(url, { signal })
    if (!res.ok) {
      throw new AppError(`Failed to fetch subtitle (${res.status})`, "network", {
        status: res.status,
      })
    }
    const text = await res.text()
    return text
      .replace(/^\uFEFF/, "")
      .replace(/\r\n/g, "\n")
      .replace(/\r/g, "\n")
  },
}
