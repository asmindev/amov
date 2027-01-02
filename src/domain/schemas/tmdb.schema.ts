import { z } from "zod"

export const tmdbGenreSchema = z.object({
  id: z.number(),
  name: z.string(),
})

export const tmdbMediaItemSchema = z.object({
  id: z.number(),
  media_type: z.enum(["movie", "tv", "person"]).optional(),
  title: z.string().optional(),
  name: z.string().optional(),
  original_title: z.string().optional(),
  original_name: z.string().optional(),
  overview: z.string().default(""),
  poster_path: z.string().nullable().optional(),
  backdrop_path: z.string().nullable().optional(),
  release_date: z.string().optional(),
  first_air_date: z.string().optional(),
  vote_average: z.number().default(0),
  vote_count: z.number().default(0),
  popularity: z.number().default(0),
  genre_ids: z.array(z.number()).optional(),
  genres: z.array(tmdbGenreSchema).optional(),
  adult: z.boolean().optional(),
  original_language: z.string().optional(),
})

export const tmdbPaginatedSchema = z.object({
  page: z.number().default(1),
  total_pages: z.number().default(1),
  total_results: z.number().default(0),
  results: z.array(tmdbMediaItemSchema).default([]),
})

export const tmdbCastMemberSchema = z.object({
  id: z.number(),
  name: z.string(),
  character: z.string().optional(),
  profile_path: z.string().nullable().optional(),
})

export const tmdbVideoSchema = z.object({
  id: z.string(),
  key: z.string(),
  name: z.string(),
  site: z.string(),
  type: z.string(),
  official: z.boolean().optional(),
})

export const tmdbSeasonSummarySchema = z.object({
  id: z.number(),
  season_number: z.number(),
  name: z.string(),
  episode_count: z.number().default(0),
  poster_path: z.string().nullable().optional(),
  air_date: z.string().nullable().optional(),
})

export const tmdbEpisodeSchema = z.object({
  id: z.number(),
  episode_number: z.number(),
  season_number: z.number(),
  name: z.string(),
  overview: z.string().default(""),
  still_path: z.string().nullable().optional(),
  air_date: z.string().nullable().optional(),
  runtime: z.number().nullable().optional(),
  vote_average: z.number().default(0),
})

export const tmdbMediaDetailSchema = tmdbMediaItemSchema.extend({
  tagline: z.string().nullable().optional(),
  runtime: z.number().nullable().optional(),
  episode_run_time: z.array(z.number()).optional(),
  number_of_seasons: z.number().optional(),
  number_of_episodes: z.number().optional(),
  seasons: z.array(tmdbSeasonSummarySchema).optional(),
  imdb_id: z.string().nullable().optional(),
  homepage: z.string().nullable().optional(),
  original_title: z.string().nullable().optional(),
  original_name: z.string().nullable().optional(),
  vote_count: z.number().optional(),
  external_ids: z
    .object({
      imdb_id: z.string().nullable().optional(),
    })
    .optional(),
  keywords: z
    .object({
      keywords: z.array(z.object({ id: z.number(), name: z.string() })).optional(),
      results: z.array(z.object({ id: z.number(), name: z.string() })).optional(),
    })
    .optional(),
  reviews: z
    .object({
      results: z
        .array(
          z.object({
            id: z.string(),
            author: z.string(),
            content: z.string(),
            created_at: z.string().optional(),
            author_details: z
              .object({
                rating: z.number().nullable().optional(),
              })
              .optional(),
          })
        )
        .default([]),
    })
    .optional(),
  status: z.string().nullish(),
  original_language: z.string().nullish(),
  origin_country: z.array(z.string()).optional(),
  spoken_languages: z
    .array(
      z.object({
        english_name: z.string().optional(),
        name: z.string().optional(),
      })
    )
    .optional(),
  production_companies: z
    .array(z.object({ id: z.number(), name: z.string() }))
    .optional(),
  networks: z.array(z.object({ id: z.number(), name: z.string() })).optional(),
  created_by: z
    .array(z.object({ id: z.number(), name: z.string() }))
    .optional(),
  budget: z.number().optional(),
  revenue: z.number().optional(),
  credits: z
    .object({
      cast: z.array(tmdbCastMemberSchema).default([]),
      crew: z
        .array(
          z.object({
            id: z.number(),
            name: z.string(),
            job: z.string().optional(),
            department: z.string().optional(),
          })
        )
        .default([]),
    })
    .optional(),
  videos: z
    .object({
      results: z.array(tmdbVideoSchema).default([]),
    })
    .optional(),
  images: z
    .object({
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
    .optional(),
  recommendations: tmdbPaginatedSchema.optional(),
  similar: tmdbPaginatedSchema.optional(),
  belongs_to_collection: z
    .object({
      id: z.number(),
      name: z.string(),
    })
    .nullable()
    .optional(),
  translations: z
    .object({
      translations: z
        .array(
          z.object({
            iso_639_1: z.string(),
            iso_3166_1: z.string().optional(),
            data: z
              .object({
                title: z.string().optional(),
                name: z.string().optional(),
                overview: z.string().optional(),
              })
              .optional(),
          })
        )
        .default([]),
    })
    .optional(),
  alternative_titles: z
    .object({
      titles: z
        .array(
          z.object({
            iso_3166_1: z.string().optional(),
            title: z.string(),
            type: z.string().optional(),
          })
        )
        .optional(),
      results: z
        .array(
          z.object({
            iso_3166_1: z.string().optional(),
            title: z.string(),
            type: z.string().optional(),
          })
        )
        .optional(),
    })
    .optional(),
})

export const tmdbSeasonDetailSchema = z.object({
  id: z.number(),
  season_number: z.number(),
  name: z.string(),
  episodes: z.array(tmdbEpisodeSchema).default([]),
})
