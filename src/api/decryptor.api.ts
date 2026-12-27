import { DECRYPTOR_URL, DEFAULT_DECRYPTOR_PROVIDERS } from "@/lib/config"

export interface DecryptorProviderItem {
  name: string
  endpoint: string
}

export interface DecryptorProvidersResponse {
  providers: DecryptorProviderItem[]
}

export async function fetchDecryptorProviders(): Promise<string[]> {
  try {
    const res = await fetch(`${DECRYPTOR_URL}/providers`)
    if (!res.ok) {
      throw new Error(`Failed to fetch providers: ${res.status}`)
    }
    const data = (await res.json()) as DecryptorProvidersResponse
    if (data.providers && Array.isArray(data.providers) && data.providers.length > 0) {
      return data.providers.map((p) => p.name)
    }
    return [...DEFAULT_DECRYPTOR_PROVIDERS]
  } catch (err) {
    console.warn("Failed to fetch dynamic decryptor providers, using defaults:", err)
    return [...DEFAULT_DECRYPTOR_PROVIDERS]
  }
}

export interface StreamSource {
  quality: string
  size?: string | null
  url: string
  type?: string
  headers?: Record<string, string> | null
  source?: string | null
}

export interface StreamSubtitle {
  lang: string
  language: string
  url: string
}

export interface UnifiedMediaMeta {
  title: string
  provider: string
  mediaType: "movie" | "tv"
  tmdbId?: string | null
  imdbId?: string | null
  year?: string | null
  cover?: string | null
  requestedTitle?: string | null
  titleMatched?: boolean | null
  yearMismatch?: boolean | null
}

export interface UnifiedEpisodeInfo {
  season?: number | null
  episode?: number | null
}

export interface UnifiedMediaResponse {
  meta: UnifiedMediaMeta
  episode?: UnifiedEpisodeInfo | null
  sources: StreamSource[]
  subtitles: StreamSubtitle[]
}

export interface DecryptorResult {
  provider: string
  meta?: UnifiedMediaMeta
  episode?: UnifiedEpisodeInfo | null
  sources: StreamSource[]
  subtitles: StreamSubtitle[]
}

export interface FetchSourcesParams {
  tmdbId: string
  title: string
  originalTitle?: string
  englishTitle?: string
  year: string
  mediaType: "movie" | "tv"
  provider: string
  imdbId?: string
  season?: number
  episode?: number
}

export async function fetchDecryptedSources(
  params: FetchSourcesParams
): Promise<DecryptorResult> {
  // ── 1. Handle Moviebox Provider ──
  if (params.provider.toLowerCase() === "moviebox") {
    let mbJson: UnifiedMediaResponse | null = null

    // Direct IMDB ID Reverse Lookup if imdbId is present
    if (params.imdbId && params.imdbId.startsWith("tt")) {
      const mbQs = new URLSearchParams({
        imdbId: params.imdbId,
        originalTitle: params.originalTitle || params.title,
        mediaType: params.mediaType,
        ...(params.englishTitle ? { englishTitle: params.englishTitle } : {}),
        ...(params.year ? { year: params.year } : {}),
        ...(params.season !== undefined
          ? { seasonId: String(params.season) }
          : {}),
        ...(params.episode !== undefined
          ? { episodeId: String(params.episode) }
          : {}),
      })

      const mbRes = await fetch(
        `${DECRYPTOR_URL}/moviebox/sources?${mbQs.toString()}`
      )
      if (mbRes.ok) {
        mbJson = (await mbRes.json()) as UnifiedMediaResponse
      }
    }

    // A title/year mismatch is the backend *intentionally* returning no sources
    // because the resolved subject is not the film the client asked for. Never
    // fall back to a fuzzy search in that case — the film simply isn't available
    // under the requested title/year, and searching would stream a wrong film.
    const titleMismatch = mbJson?.meta?.titleMatched === false
    const yearMismatch = mbJson?.meta?.yearMismatch === true
    if (titleMismatch || yearMismatch) {
      const reason = titleMismatch ? "different title" : "different year"
      throw new Error(
        `Moviebox: resolved to a ${reason} — "${params.originalTitle || params.title}" (${params.year}) may not be available on Moviebox`
      )
    }

    // Fallback: search Moviebox catalog by title if imdbId is missing or the
    // (matching) film has no streams. The fallback query still passes the
    // original/english titles and year so the backend match gate stays on.
    if (!mbJson || !mbJson.sources || mbJson.sources.length === 0) {
      const searchTitle = (params.originalTitle || params.title).trim()
      if (!searchTitle) {
        throw new Error("Moviebox: no IMDB ID and no title to search")
      }
      const searchRes = await fetch(
        `${DECRYPTOR_URL}/moviebox/search?q=${encodeURIComponent(searchTitle)}`
      )
      if (!searchRes.ok) {
        throw new Error(`Moviebox search failed for "${searchTitle}"`)
      }
      const searchJson = (await searchRes.json()) as {
        results?: Array<{
          subjectId: string
          title: string
          year: string
          subjectType: number
        }>
      }
      const results = searchJson.results ?? []
      if (results.length === 0) {
        throw new Error(
          `Moviebox: title "${params.title}" not found on Moviebox`
        )
      }

      // Match candidate by subjectType (1=movie, 2=tv) and year
      const targetType = params.mediaType === "tv" ? 2 : 1
      const candidate =
        results.find(
          (r) =>
            r.subjectType === targetType &&
            params.year &&
            r.year === params.year
        ) ||
        results.find((r) => r.subjectType === targetType) ||
        results[0]

      const mbQs = new URLSearchParams({
        subjectId: candidate.subjectId,
        // Keep the backend match gate active: pass the titles + year so a
        // wrong film is still caught even on the search fallback path.
        ...(params.originalTitle
          ? { originalTitle: params.originalTitle }
          : {}),
        ...(params.englishTitle ? { englishTitle: params.englishTitle } : {}),
        ...(params.year ? { year: params.year } : {}),
        ...(params.season !== undefined
          ? { seasonId: String(params.season) }
          : {}),
        ...(params.episode !== undefined
          ? { episodeId: String(params.episode) }
          : {}),
      })

      const mbRes = await fetch(
        `${DECRYPTOR_URL}/moviebox/sources?${mbQs.toString()}`
      )
      if (!mbRes.ok) {
        const body = (await mbRes.json().catch(() => ({}))) as {
          detail?: string
        }
        throw new Error(body.detail ?? `Moviebox HTTP ${mbRes.status}`)
      }
      mbJson = (await mbRes.json()) as UnifiedMediaResponse

      // The search fallback still runs the backend match gate (titles + year
      // are passed above). If it still returns a mismatch, the film really is
      // not available under the requested title/year — surface that.
      if (
        mbJson?.meta?.titleMatched === false ||
        mbJson?.meta?.yearMismatch === true
      ) {
        throw new Error(
          `Moviebox: resolved to a different film — "${params.originalTitle || params.title}" (${params.year}) may not be available on Moviebox`
        )
      }
    }

    return {
      provider: "Moviebox",
      meta: mbJson.meta,
      episode: mbJson.episode,
      sources: mbJson.sources ?? [],
      subtitles: mbJson.subtitles ?? [],
    }
  }

  // ── 2. Handle LK21 Provider ──
  if (params.provider.toLowerCase() === "lk21") {
    const qs = new URLSearchParams({
      title: params.title,
      ...(params.originalTitle ? { original_title: params.originalTitle } : {}),
      ...(params.englishTitle ? { english_title: params.englishTitle } : {}),
      ...(params.year ? { year: params.year } : {}),
    })

    const res = await fetch(`${DECRYPTOR_URL}/lk21/sources?${qs.toString()}`)
    if (!res.ok) {
      const body = (await res.json().catch(() => ({}))) as { detail?: string }
      throw new Error(body.detail ?? `LK21 HTTP ${res.status}`)
    }
    const json = (await res.json()) as UnifiedMediaResponse

    return {
      provider: "LK21",
      meta: json.meta,
      episode: json.episode,
      sources: json.sources ?? [],
      subtitles: json.subtitles ?? [],
    }
  }

  // ── 3. Handle VidSrc / Other Decryptor Providers ──
  const qs = new URLSearchParams({
    tmdbId: params.tmdbId,
    mediaType: params.mediaType,
    title: params.title,
    provider: params.provider,
    ...(params.year ? { year: params.year } : {}),
    ...(params.imdbId ? { imdbId: params.imdbId } : {}),
    ...(params.season !== undefined ? { seasonId: String(params.season) } : {}),
    ...(params.episode !== undefined
      ? { episodeId: String(params.episode) }
      : {}),
  })

  const res = await fetch(`${DECRYPTOR_URL}/sources?${qs.toString()}`)

  if (res.status === 429) {
    throw new Error("Rate limited by upstream — please wait and retry")
  }
  if (res.status === 502) {
    throw new Error(`Provider ${params.provider} failed — upstream error`)
  }
  if (res.status === 504) {
    throw new Error(`Provider ${params.provider} timed out`)
  }
  if (!res.ok) {
    const body = (await res.json().catch(() => ({}))) as { detail?: string }
    throw new Error(body.detail ?? `HTTP ${res.status}`)
  }

  const json = (await res.json()) as UnifiedMediaResponse & {
    data?: { sources: StreamSource[]; subtitles: StreamSubtitle[] }
  }

  if (json.meta) {
    return {
      provider: json.meta.provider || params.provider,
      meta: json.meta,
      episode: json.episode,
      sources: json.sources ?? [],
      subtitles: json.subtitles ?? [],
    }
  }

  return {
    provider: params.provider,
    sources: json.data?.sources ?? [],
    subtitles: json.data?.subtitles ?? [],
  }
}

// ── Wyzie Subtitles ──────────────────────────────────────────────────────────

export interface WyzieSubtitle {
  id: string
  url: string
  flagUrl: string
  format: string
  encoding: string
  display: string
  language: string
  media: string
  isHearingImpaired: boolean
  source: string
  release: string
  releases: string[]
  fileName: string
  downloadCount: number
  origin: string
  ai: boolean
}

export interface WyzieSubtitleGroup {
  language: string
  display: string
  flagUrl: string
  subtitles: WyzieSubtitle[]
}

export interface FetchWyzieParams {
  tmdbId?: string
  imdbId?: string
  mediaType?: "movie" | "tv"
  season?: number
  episode?: number
  language?: string
}

export async function fetchWyzieSubtitles(
  params: FetchWyzieParams
): Promise<WyzieSubtitleGroup[]> {
  const qs = new URLSearchParams()

  if (params.tmdbId) qs.set("tmdbId", params.tmdbId)
  if (params.imdbId) qs.set("imdbId", params.imdbId)
  if (params.language) qs.set("language", params.language)
  if (params.season !== undefined) qs.set("season", String(params.season))
  if (params.episode !== undefined) qs.set("episode", String(params.episode))

  const res = await fetch(`${DECRYPTOR_URL}/wyzie?${qs.toString()}`)

  if (!res.ok) {
    const body = (await res.json().catch(() => ({}))) as { detail?: string }
    throw new Error(body.detail ?? `Wyzie HTTP ${res.status}`)
  }

  const data = (await res.json()) as WyzieSubtitleGroup[]
  return data
}

// ── SubSource Subtitles ──────────────────────────────────────────────────────

export interface FetchSubsourceParams {
  title: string
  year: string
  tmdbId: string
  imdbId: string
  season?: number
  episode?: number
}

export async function fetchSubsourceSubtitles(
  params: FetchSubsourceParams
): Promise<WyzieSubtitleGroup[]> {
  const qs = new URLSearchParams()
  qs.set("title", params.title)
  qs.set("year", params.year)
  qs.set("tmdbId", params.tmdbId)
  qs.set("imdbId", params.imdbId)
  if (params.season !== undefined) qs.set("season", String(params.season))
  if (params.episode !== undefined) qs.set("episode", String(params.episode))

  const res = await fetch(`${DECRYPTOR_URL}/subsource?${qs.toString()}`)
  if (!res.ok) {
    const body = (await res.json().catch(() => ({}))) as { detail?: string }
    throw new Error(body.detail ?? `SubSource HTTP ${res.status}`)
  }

  return (await res.json()) as WyzieSubtitleGroup[]
}
