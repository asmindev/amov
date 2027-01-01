import { TMDB_ENDPOINTS } from "@/core/config/api.config"
import { APP_CONFIG } from "@/core/config/app.config"
import { STORAGE_KEYS } from "@/core/constants/storage-keys"
import { tmdbGet } from "@/core/http/http-client"
import { typedStorage } from "@/core/storage/typed-storage"
import { toTmdbLang } from "@/i18n"
import {
  tmdbGenreSchema,
  tmdbMediaDetailSchema,
  tmdbPaginatedSchema,
  tmdbSeasonDetailSchema,
  tmdbVideoSchema,
} from "@/domain/schemas/tmdb.schema"
import type {
  MediaType,
  TmdbGenre,
  TmdbMediaDetail,
  TmdbPaginated,
  TmdbSeasonDetail,
  TmdbVideo,
} from "@/domain/types/media.types"
import { z } from "zod"
import { isLatinScript } from "@/domain/helpers/title-latin"
import { pickTmdbLogoUrl } from "@/domain/helpers/tmdb-image"

const genreListResponseSchema = z.object({
  genres: z.array(tmdbGenreSchema).default([]),
})

const videosResponseSchema = z.object({
  results: z.array(tmdbVideoSchema).default([]),
})

const imagesResponseSchema = z.object({
  logos: z
    .array(
      z.object({
        file_path: z.string(),
        iso_639_1: z.string().nullable().optional(),
        vote_average: z.number().optional(),
      })
    )
    .default([]),
})

export interface DiscoverParams {
  mediaType?: "movie" | "tv"
  page?: number
  genres?: number[]
  year?: string
  country?: string
  providers?: number[]
  sortBy?: string
}

async function fetchPaginatedWithLatinFallback(
  path: string,
  params?: Record<string, string | number | boolean | undefined>,
  signal?: AbortSignal
): Promise<TmdbPaginated> {
  const raw = await tmdbGet<unknown>(path, params, signal)
  const parsed = tmdbPaginatedSchema.parse(raw)
  const lang = toTmdbLang(
    typedStorage.getString(STORAGE_KEYS.appLanguage, APP_CONFIG.defaultLanguage)
  )
  const hasNonLatinTitle = parsed.results.some((item) => {
    const t = item.title || item.name
    return Boolean(t) && !isLatinScript(t)
  })
  if (lang !== "id-ID" || !hasNonLatinTitle) {
    return parsed
  }

  try {
    const enRaw = await tmdbGet<unknown>(
      path,
      { ...params, language: "en-US" },
      signal
    )
    const enParsed = tmdbPaginatedSchema.parse(enRaw)
    const enById = new Map(enParsed.results.map((item) => [item.id, item]))
    return {
      ...parsed,
      results: parsed.results.map((item) => {
        const enItem = enById.get(item.id)
        if (!enItem) return item
        const currentTitle = item.title || item.name
        const needsLatinTitle = Boolean(currentTitle) && !isLatinScript(currentTitle)
        return {
          ...item,
          ...(needsLatinTitle && enItem.title ? { title: enItem.title } : {}),
          ...(needsLatinTitle && enItem.name ? { name: enItem.name } : {}),
          overview: item.overview || enItem.overview || "",
        }
      }),
    }
  } catch {
    return parsed
  }
}

export const tmdbService = {
  async getTrending(
    mediaType: "all" | "movie" | "tv" = "all",
    page = 1,
    signal?: AbortSignal
  ): Promise<TmdbPaginated> {
    const path =
      mediaType === "movie"
        ? TMDB_ENDPOINTS.movies.trending
        : mediaType === "tv"
          ? TMDB_ENDPOINTS.tv.trending
          : TMDB_ENDPOINTS.movies.trendingAll
    return fetchPaginatedWithLatinFallback(path, { page }, signal)
  },

  async getPopularMovies(page = 1, signal?: AbortSignal): Promise<TmdbPaginated> {
    return fetchPaginatedWithLatinFallback(
      TMDB_ENDPOINTS.movies.popular,
      { page },
      signal
    )
  },

  async getTopRatedMovies(page = 1, signal?: AbortSignal): Promise<TmdbPaginated> {
    return fetchPaginatedWithLatinFallback(
      TMDB_ENDPOINTS.movies.topRated,
      { page },
      signal
    )
  },

  async getNetflixCatalog(
    mediaType: MediaType,
    page = 1,
    signal?: AbortSignal
  ): Promise<TmdbPaginated> {
    const path =
      mediaType === "tv"
        ? TMDB_ENDPOINTS.tv.discover
        : TMDB_ENDPOINTS.movies.discover
    return fetchPaginatedWithLatinFallback(
      path,
      {
        page,
        with_watch_providers: APP_CONFIG.netflixProviderId,
        watch_region: APP_CONFIG.watchRegion,
        sort_by: APP_CONFIG.defaultSortBy,
      },
      signal
    )
  },

  async getByGenre(
    mediaType: MediaType,
    genreId: number,
    page = 1,
    signal?: AbortSignal
  ): Promise<TmdbPaginated> {
    const path =
      mediaType === "tv"
        ? TMDB_ENDPOINTS.tv.discover
        : TMDB_ENDPOINTS.movies.discover
    return fetchPaginatedWithLatinFallback(
      path,
      {
        page,
        with_genres: String(genreId),
        sort_by: APP_CONFIG.defaultSortBy,
      },
      signal
    )
  },

  async discover(
    params: DiscoverParams,
    signal?: AbortSignal
  ): Promise<TmdbPaginated> {
    const mediaType = params.mediaType ?? "movie"
    const path =
      mediaType === "tv"
        ? TMDB_ENDPOINTS.tv.discover
        : TMDB_ENDPOINTS.movies.discover

    const query: Record<string, string | number | undefined> = {
      page: params.page ?? 1,
      sort_by: params.sortBy ?? APP_CONFIG.defaultSortBy,
    }
    if (params.genres?.length) {
      query.with_genres = params.genres.join(",")
    }
    if (params.year) {
      if (mediaType === "tv") query.first_air_date_year = params.year
      else query.primary_release_year = params.year
    }
    if (params.country) {
      query.with_origin_country = params.country
    }
    if (params.providers?.length) {
      query.with_watch_providers = params.providers.join("|")
      query.watch_region = APP_CONFIG.watchRegion
    }

    return fetchPaginatedWithLatinFallback(path, query, signal)
  },

  async getDetail(
    mediaType: MediaType,
    id: string | number,
    signal?: AbortSignal
  ): Promise<TmdbMediaDetail> {
    const path =
      mediaType === "tv"
        ? TMDB_ENDPOINTS.tv.detail(String(id))
        : TMDB_ENDPOINTS.movies.detail(String(id))
    const raw = await tmdbGet<unknown>(
      path,
      {
        append_to_response:
          "credits,videos,images,keywords,reviews,recommendations,similar,external_ids,translations",
        include_image_language: "en,id,null",
      },
      signal
    )
    const parsed = tmdbMediaDetailSchema.parse(raw)
    const enData = parsed.translations?.translations?.find(
      (t) => t.iso_639_1 === "en"
    )?.data
    const currentTitle = parsed.title || parsed.name
    const needsLatinTitle = Boolean(currentTitle) && !isLatinScript(currentTitle)

    return {
      ...parsed,
      ...(needsLatinTitle && enData?.title ? { title: enData.title } : {}),
      ...(needsLatinTitle && enData?.name ? { name: enData.name } : {}),
      overview: parsed.overview || enData?.overview || "",
    }
  },

  async getEnglishTitle(
    mediaType: MediaType,
    id: string | number,
    signal?: AbortSignal
  ): Promise<string | null> {
    const path =
      mediaType === "tv"
        ? TMDB_ENDPOINTS.tv.detail(String(id))
        : TMDB_ENDPOINTS.movies.detail(String(id))
    const raw = await tmdbGet<{ title?: string; name?: string }>(
      path,
      { language: "en-US" },
      signal
    )
    return raw.title || raw.name || null
  },

  async getSeason(
    tvId: string | number,
    seasonNumber: number,
    signal?: AbortSignal
  ): Promise<TmdbSeasonDetail> {
    const raw = await tmdbGet<unknown>(
      TMDB_ENDPOINTS.tv.season(String(tvId), seasonNumber),
      undefined,
      signal
    )
    const parsed = tmdbSeasonDetailSchema.parse(raw)
    const lang = toTmdbLang(
      typedStorage.getString(STORAGE_KEYS.appLanguage, APP_CONFIG.defaultLanguage)
    )
    if (lang === "id-ID" && parsed.episodes.some((ep) => !ep.overview)) {
      try {
        const enRaw = await tmdbGet<unknown>(
          TMDB_ENDPOINTS.tv.season(String(tvId), seasonNumber),
          { language: "en-US" },
          signal
        )
        const enParsed = tmdbSeasonDetailSchema.parse(enRaw)
        const enByNumber = new Map(
          enParsed.episodes.map((ep) => [ep.episode_number, ep.overview])
        )
        return {
          ...parsed,
          episodes: parsed.episodes.map((ep) => ({
            ...ep,
            overview: ep.overview || enByNumber.get(ep.episode_number) || "",
          })),
        }
      } catch {
        return parsed
      }
    }
    return parsed
  },

  async getVideos(
    mediaType: MediaType,
    id: string | number,
    signal?: AbortSignal
  ): Promise<TmdbVideo[]> {
    const path =
      mediaType === "tv"
        ? TMDB_ENDPOINTS.tv.videos(String(id))
        : TMDB_ENDPOINTS.movies.videos(String(id))
    const raw = await tmdbGet<unknown>(path, { language: "en-US" }, signal)
    return videosResponseSchema.parse(raw).results
  },

  async getLogo(
    mediaType: MediaType,
    id: string | number,
    signal?: AbortSignal
  ): Promise<string | null> {
    const path =
      mediaType === "tv"
        ? TMDB_ENDPOINTS.tv.images(String(id))
        : TMDB_ENDPOINTS.movies.images(String(id))
    const raw = await tmdbGet<unknown>(
      path,
      { include_image_language: "en,id,null" },
      signal
    )
    const parsed = imagesResponseSchema.parse(raw)
    return pickTmdbLogoUrl(parsed.logos)
  },

  async getGenres(
    mediaType: MediaType = "movie",
    signal?: AbortSignal
  ): Promise<TmdbGenre[]> {
    const path =
      mediaType === "tv"
        ? TMDB_ENDPOINTS.genres.tvList
        : TMDB_ENDPOINTS.genres.movieList
    const raw = await tmdbGet<unknown>(path, undefined, signal)
    return genreListResponseSchema.parse(raw).genres
  },

  async searchMulti(
    query: string,
    page = 1,
    signal?: AbortSignal
  ): Promise<TmdbPaginated> {
    return fetchPaginatedWithLatinFallback(
      TMDB_ENDPOINTS.search.multi,
      { query, page, include_adult: false },
      signal
    )
  },
}
