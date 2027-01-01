import { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import {
  getMatchPercentage,
  getMaturityLabel,
  getQualityLabel,
} from "@/domain/helpers/media-badges"
import { getTmdbImageUrl } from "@/domain/helpers/tmdb-image"
import type { MediaType } from "@/domain/types/media.types"
import { tmdbQueries } from "@/services/tmdb/tmdb.queries"
import { useLibraryStore } from "@/state/library.store"

export function useMovieDetail(mediaId: string, mediaType: MediaType) {
  const { data: detail, isLoading } = useQuery(
    tmdbQueries.detail(mediaType, mediaId)
  )
  const seasons = (detail?.seasons ?? []).filter((s) => s.season_number > 0)
  const [selectedSeason, setSelectedSeason] = useState(1)
  const [liked, setLiked] = useState(false)
  const [trailerOpen, setTrailerOpen] = useState(false)
  const [mobileTab, setMobileTab] = useState<"episodes" | "similar">(
    mediaType === "tv" ? "episodes" : "similar"
  )

  const seasonQuery = useQuery({
    ...tmdbQueries.season(mediaId, selectedSeason),
    enabled: mediaType === "tv" && seasons.length > 0,
  })

  const toggleWatchlist = useLibraryStore((s) => s.toggleWatchlist)
  const isSaved = useLibraryStore((s) => s.isInWatchlist(mediaType, mediaId))
  const isInWatchlist = useLibraryStore((s) => s.isInWatchlist)

  if (!detail) {
    return {
      detail: null,
      isLoading,
      seasons,
      selectedSeason,
      setSelectedSeason,
      liked,
      toggleLike: () => setLiked((prev) => !prev),
      trailerOpen,
      setTrailerOpen,
      mobileTab,
      setMobileTab,
      episodes: [],
      isEpisodesLoading: false,
      isSaved,
      isInWatchlist,
      toggleWatchlist,
      meta: null,
    }
  }

  const title = detail.title || detail.name || "Untitled"
  const releaseDate = detail.release_date || detail.first_air_date || ""
  const backdropUrl = getTmdbImageUrl(
    detail.backdrop_path || detail.poster_path,
    "original"
  )
  const posterUrl = getTmdbImageUrl(
    detail.poster_path || detail.backdrop_path,
    "w780"
  )
  const runtime = detail.runtime ?? detail.episode_run_time?.[0] ?? null
  const matchPct = getMatchPercentage(detail.vote_average)
  const quality = getQualityLabel(detail.popularity, releaseDate)
  const maturity = getMaturityLabel(detail.adult)
  const cast = detail.credits?.cast?.slice(0, 12) ?? []
  const genres = detail.genres ?? []
  const trailer = detail.videos?.results?.find(
    (v) =>
      v.site === "YouTube" &&
      (v.type === "Trailer" || v.type === "Teaser")
  )
  const recs = (
    detail.recommendations?.results?.length
      ? detail.recommendations.results
      : detail.similar?.results ?? []
  ).slice(0, 9)

  return {
    detail,
    isLoading,
    seasons,
    selectedSeason,
    setSelectedSeason,
    liked,
    toggleLike: () => setLiked((prev) => !prev),
    trailerOpen,
    setTrailerOpen,
    mobileTab,
    setMobileTab,
    episodes: seasonQuery.data?.episodes ?? [],
    isEpisodesLoading: seasonQuery.isLoading,
    isSaved,
    isInWatchlist,
    toggleWatchlist,
    meta: {
      title,
      releaseDate,
      backdropUrl,
      posterUrl,
      runtime,
      matchPct,
      quality,
      maturity,
      cast,
      genres,
      trailer,
      recs,
      hasTvEpisodes: mediaType === "tv" && seasons.length > 0,
    },
  }
}
