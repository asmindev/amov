import { API_CONFIG } from "@/core/config/api.config"
import { PLAYER_CONFIG } from "@/core/config/player.config"
import { AppError } from "@/core/errors/app-error"
import { httpJson } from "@/core/http/http-client"
import { streamSubtitleSchema } from "@/domain/schemas/decryptor.schema"
import type { StreamSubtitle } from "@/domain/types/player.types"
import { z } from "zod"

const subsourceGroupSchema = z.object({
  language: z.string().nullish(),
  display: z.string().nullish(),
  subtitles: z
    .array(
      z.object({
        url: z.string().nullish(),
        display: z.string().nullish(),
        language: z.string().nullish(),
        source: z.string().nullish(),
        release: z.string().nullish(),
        fileName: z.string().nullish(),
      })
    )
    .default([]),
})

const subsourceResponseSchema = z.union([
  z.array(subsourceGroupSchema).transform((groups) =>
    groups.flatMap((group) =>
      group.subtitles
        .filter((s): s is typeof s & { url: string } => Boolean(s.url))
        .map((s) => {
          const langLabel = s.display || group.display || "Unknown"
          const detailTag = s.release || s.fileName
          return {
            url: s.url,
            lang: s.language || group.language || "",
            language: langLabel,
            source: s.source || "SubSource",
            label: detailTag ? `${langLabel} · ${detailTag}` : langLabel,
          }
        })
    )
  ),
  z
    .object({
      subtitles: z.array(streamSubtitleSchema).default([]),
    })
    .transform((r) => r.subtitles),
])

export const subtitleService = {
  async searchSubsource(
    params: {
      imdbId?: string
      tmdbId?: string
      title?: string
      year?: string
      season?: number
      episode?: number
    },
    signal?: AbortSignal
  ): Promise<StreamSubtitle[]> {
    const raw = await httpJson<unknown>(
      `${API_CONFIG.decryptorBaseUrl}/subsource`,
      {
        params,
        timeoutMs: 35_000,
        signal,
      }
    )
    return subsourceResponseSchema.parse(raw)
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
