import { queryOptions } from "@tanstack/react-query"
import type { MediaType } from "@/domain/types/media.types"
import { tmdbService, type DiscoverParams } from "./tmdb.service"

export const tmdbKeys = {
  all: ["tmdb"] as const,
  trending: (type: "all" | "movie" | "tv", page: number) =>
    [...tmdbKeys.all, "trending", type, page] as const,
  popular: (page: number) => [...tmdbKeys.all, "popular", page] as const,
  topRated: (page: number) => [...tmdbKeys.all, "topRated", page] as const,
  netflix: (type: MediaType, page: number) =>
    [...tmdbKeys.all, "netflix", type, page] as const,
  genreFeed: (type: MediaType, genreId: number, page: number) =>
    [...tmdbKeys.all, "genreFeed", type, genreId, page] as const,
  discover: (params: DiscoverParams) =>
    [...tmdbKeys.all, "discover", params] as const,
  detail: (type: MediaType, id: string | number) =>
    [...tmdbKeys.all, "detail", type, String(id)] as const,
  logo: (type: MediaType, id: string | number) =>
    [...tmdbKeys.all, "logo", type, String(id)] as const,
  season: (tvId: string | number, season: number) =>
    [...tmdbKeys.all, "season", String(tvId), season] as const,
  videos: (type: MediaType, id: string | number) =>
    [...tmdbKeys.all, "videos", type, String(id)] as const,
  genres: (type: MediaType) => [...tmdbKeys.all, "genres", type] as const,
  search: (query: string, page: number) =>
    [...tmdbKeys.all, "search", query, page] as const,
}

export const tmdbQueries = {
  trending: (type: "all" | "movie" | "tv" = "all", page = 1) =>
    queryOptions({
      queryKey: tmdbKeys.trending(type, page),
      queryFn: ({ signal }) => tmdbService.getTrending(type, page, signal),
      staleTime: 1000 * 60 * 10,
    }),

  popular: (page = 1) =>
    queryOptions({
      queryKey: tmdbKeys.popular(page),
      queryFn: ({ signal }) => tmdbService.getPopularMovies(page, signal),
      staleTime: 1000 * 60 * 10,
    }),

  topRated: (page = 1) =>
    queryOptions({
      queryKey: tmdbKeys.topRated(page),
      queryFn: ({ signal }) => tmdbService.getTopRatedMovies(page, signal),
      staleTime: 1000 * 60 * 10,
    }),

  netflix: (type: MediaType, page = 1) =>
    queryOptions({
      queryKey: tmdbKeys.netflix(type, page),
      queryFn: ({ signal }) => tmdbService.getNetflixCatalog(type, page, signal),
      staleTime: 1000 * 60 * 10,
    }),

  genreFeed: (type: MediaType, genreId: number, page = 1) =>
    queryOptions({
      queryKey: tmdbKeys.genreFeed(type, genreId, page),
      queryFn: ({ signal }) =>
        tmdbService.getByGenre(type, genreId, page, signal),
      staleTime: 1000 * 60 * 10,
    }),

  discover: (params: DiscoverParams) =>
    queryOptions({
      queryKey: tmdbKeys.discover(params),
      queryFn: ({ signal }) => tmdbService.discover(params, signal),
      staleTime: 1000 * 60 * 5,
    }),

  detail: (type: MediaType, id: string | number) =>
    queryOptions({
      queryKey: tmdbKeys.detail(type, id),
      queryFn: ({ signal }) => tmdbService.getDetail(type, id, signal),
      staleTime: 1000 * 60 * 15,
    }),

  season: (tvId: string | number, seasonNumber: number) =>
    queryOptions({
      queryKey: tmdbKeys.season(tvId, seasonNumber),
      queryFn: ({ signal }) => tmdbService.getSeason(tvId, seasonNumber, signal),
      staleTime: 1000 * 60 * 15,
    }),

  logo: (type: MediaType, id: string | number) =>
    queryOptions({
      queryKey: tmdbKeys.logo(type, id),
      queryFn: ({ signal }) => tmdbService.getLogo(type, id, signal),
      staleTime: 1000 * 60 * 60,
    }),

  genres: (type: MediaType = "movie") =>
    queryOptions({
      queryKey: tmdbKeys.genres(type),
      queryFn: ({ signal }) => tmdbService.getGenres(type, signal),
      staleTime: 1000 * 60 * 60,
    }),

  search: (query: string, page = 1) =>
    queryOptions({
      queryKey: tmdbKeys.search(query, page),
      queryFn: ({ signal }) => tmdbService.searchMulti(query, page, signal),
      enabled: query.trim().length >= 2,
      staleTime: 1000 * 60 * 2,
    }),
}
