import type { z } from "zod"
import { isLatinScript } from "@/domain/helpers/title-latin"
import type {
  tmdbCastMemberSchema,
  tmdbEpisodeSchema,
  tmdbGenreSchema,
  tmdbMediaDetailSchema,
  tmdbMediaItemSchema,
  tmdbPaginatedSchema,
  tmdbSeasonDetailSchema,
  tmdbSeasonSummarySchema,
  tmdbVideoSchema,
} from "@/domain/schemas/tmdb.schema"

export type MediaType = "movie" | "tv"
export type TmdbGenre = z.infer<typeof tmdbGenreSchema>
export type TmdbMediaItem = z.infer<typeof tmdbMediaItemSchema>
export type TmdbPaginated = z.infer<typeof tmdbPaginatedSchema>
export type TmdbMediaDetail = z.infer<typeof tmdbMediaDetailSchema>
export type TmdbCastMember = z.infer<typeof tmdbCastMemberSchema>
export type TmdbVideo = z.infer<typeof tmdbVideoSchema>
export type TmdbSeasonSummary = z.infer<typeof tmdbSeasonSummarySchema>
export type TmdbEpisode = z.infer<typeof tmdbEpisodeSchema>
export type TmdbSeasonDetail = z.infer<typeof tmdbSeasonDetailSchema>

export interface NormalizedMedia {
  id: number
  mediaType: MediaType
  title: string
  originalTitle: string
  overview: string
  posterPath: string | null
  backdropPath: string | null
  releaseDate: string
  year: string
  rating: number
  popularity: number
  genreIds: number[]
}

export function normalizeMediaItem(
  item: TmdbMediaItem,
  fallbackType: MediaType = "movie"
): NormalizedMedia {
  const mediaType: MediaType =
    item.media_type === "tv" || item.media_type === "movie"
      ? item.media_type
      : item.first_air_date && !item.release_date
        ? "tv"
        : fallbackType
  const releaseDate = item.release_date || item.first_air_date || ""
  const rawOriginal = (item.original_title || item.original_name || "").trim()
  const localizedTitle = (item.title || item.name || "").trim()
  const displayTitle = isLatinScript(rawOriginal)
    ? rawOriginal
    : isLatinScript(localizedTitle)
      ? localizedTitle
      : rawOriginal || localizedTitle || "Untitled"

  return {
    id: item.id,
    mediaType,
    title: displayTitle,
    originalTitle: rawOriginal || displayTitle,
    overview: item.overview || "",
    posterPath: item.poster_path ?? null,
    backdropPath: item.backdrop_path ?? null,
    releaseDate,
    year: releaseDate.slice(0, 4),
    rating: item.vote_average ?? 0,
    popularity: item.popularity ?? 0,
    genreIds: item.genre_ids ?? item.genres?.map((g) => g.id) ?? [],
  }
}
