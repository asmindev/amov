import { env } from "./env"

export const API_CONFIG = {
  tmdbBaseUrl: env.VITE_API_BASE_URL,
  tmdbToken: env.VITE_MOVIE_API_TOKEN,
  imageBaseUrl: env.VITE_IMAGE_BASE_URL,
  decryptorBaseUrl: env.VITE_DECRYPTOR_URL,
  defaultTimeoutMs: 15_000,
  sourceTimeoutMs: 25_000,
} as const

export const TMDB_ENDPOINTS = {
  movies: {
    trending: "/trending/movie/week",
    trendingAll: "/trending/all/week",
    topRated: "/movie/top_rated",
    popular: "/movie/popular",
    detail: (id: string) => `/movie/${id}`,
    images: (id: string) => `/movie/${id}/images`,
    similar: (id: string) => `/movie/${id}/recommendations`,
    videos: (id: string) => `/movie/${id}/videos`,
    alternativeTitles: (id: string) => `/movie/${id}/alternative_titles`,
    discover: "/discover/movie",
  },
  tv: {
    trending: "/trending/tv/week",
    discover: "/discover/tv",
    detail: (id: string) => `/tv/${id}`,
    images: (id: string) => `/tv/${id}/images`,
    similar: (id: string) => `/tv/${id}/recommendations`,
    videos: (id: string) => `/tv/${id}/videos`,
    alternativeTitles: (id: string) => `/tv/${id}/alternative_titles`,
    season: (id: string, seasonNumber: number) =>
      `/tv/${id}/season/${seasonNumber}`,
  },
  genres: {
    movieList: "/genre/movie/list",
    tvList: "/genre/tv/list",
  },
  search: {
    movies: "/search/movie",
    tv: "/search/tv",
    multi: "/search/multi",
  },
} as const
