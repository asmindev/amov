import { TMDB_ENDPOINTS } from "@/core/config/api.config"
import { APP_CONFIG } from "@/core/config/app.config"
import { tmdbGet } from "@/core/http/http-client"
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
    const raw = await tmdbGet<unknown>(path, { page }, signal)
    return tmdbPaginatedSchema.parse(raw)
  },

  async getPopularMovies(page = 1, signal?: AbortSignal): Promise<TmdbPaginated> {
    const raw = await tmdbGet<unknown>(TMDB_ENDPOINTS.movies.popular, { page }, signal)
    return tmdbPaginatedSchema.parse(raw)
  },

  async getTopRatedMovies(page = 1, signal?: AbortSignal): Promise<TmdbPaginated> {
    const raw = await tmdbGet<unknown>(TMDB_ENDPOINTS.movies.topRated, { page }, signal)
    return tmdbPaginatedSchema.parse(raw)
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
    const raw = await tmdbGet<unknown>(
      path,
      {
        page,
        with_watch_providers: APP_CONFIG.netflixProviderId,
        watch_region: APP_CONFIG.watchRegion,
        sort_by: APP_CONFIG.defaultSortBy,
      },
      signal
    )
    return tmdbPaginatedSchema.parse(raw)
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
    const raw = await tmdbGet<unknown>(
      path,
      {
        page,
        with_genres: String(genreId),
        sort_by: APP_CONFIG.defaultSortBy,
      },
      signal
    )
    return tmdbPaginatedSchema.parse(raw)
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

    const raw = await tmdbGet<unknown>(path, query, signal)
    return tmdbPaginatedSchema.parse(raw)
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
          "credits,videos,images,keywords,reviews,recommendations,similar,external_ids",
        include_image_language: "en,id,null",
      },
      signal
    )
    return tmdbMediaDetailSchema.parse(raw)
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
    return tmdbSeasonDetailSchema.parse(raw)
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
    const raw = await tmdbGet<unknown>(
      TMDB_ENDPOINTS.search.multi,
      { query, page, include_adult: false },
      signal
    )
    return tmdbPaginatedSchema.parse(raw)
  },
}
