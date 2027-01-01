import { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import {
  getMatchPercentage,
  getMaturityLabel,
} from "@/domain/helpers/media-badges"
import {
  getTmdbImageUrl,
  pickTmdbLogoUrl,
} from "@/domain/helpers/tmdb-image"
import type { MediaType } from "@/domain/types/media.types"
import { tmdbQueries } from "@/services/tmdb/tmdb.queries"
import { useLibraryStore } from "@/state/library.store"
import { usePreferencesStore } from "@/state/preferences.store"

function formatCompactMoney(amount?: number): string | null {
  if (!amount || amount <= 0) return null
  if (amount >= 1_000_000_000) {
    return `$${(amount / 1_000_000_000).toFixed(1)}B`
  }
  if (amount >= 1_000_000) {
    return `$${Math.round(amount / 1_000_000)}M`
  }
  return `$${amount.toLocaleString("en-US")}`
}

function formatCompactCount(n?: number): string | null {
  if (!n || n <= 0) return null
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`
  return String(n)
}

function formatFullDate(dateStr: string): string {
  if (!dateStr) return ""
  const d = new Date(dateStr)
  if (Number.isNaN(d.getTime())) return dateStr
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  })
}

export function useMovieDetail(mediaId: string, mediaType: MediaType) {
  usePreferencesStore((s) => s.language)
  const { data: detail, isLoading } = useQuery(
    tmdbQueries.detail(mediaType, mediaId)
  )
  const seasons = (detail?.seasons ?? []).filter((s) => s.season_number > 0)
  const [selectedSeason, setSelectedSeason] = useState(1)
  const [liked, setLiked] = useState(false)
  const [activeVideoKey, setActiveVideoKey] = useState<string | null>(null)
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
      activeVideoKey,
      setActiveVideoKey,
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
  const logoUrl = pickTmdbLogoUrl(detail.images?.logos)
  const runtime = detail.runtime ?? detail.episode_run_time?.[0] ?? null
  const matchPct = getMatchPercentage(detail.vote_average)
  const maturity = getMaturityLabel(detail.adult)
  const cast = detail.credits?.cast?.slice(0, 12) ?? []
  const crew = detail.credits?.crew ?? []

  const directors =
    mediaType === "tv"
      ? (detail.created_by ?? []).map((c) => c.name)
      : Array.from(
          new Set(
            crew.filter((c) => c.job === "Director").map((c) => c.name)
          )
        ).slice(0, 3)

  const writers = Array.from(
    new Set(
      crew
        .filter((c) => c.job === "Screenplay" || c.job === "Writer")
        .map((c) => c.name)
    )
  ).slice(0, 3)

  const studios = (
    mediaType === "tv" && detail.networks?.length
      ? detail.networks
      : detail.production_companies ?? []
  )
    .map((s) => s.name)
    .slice(0, 3)

  const languages = (detail.spoken_languages ?? [])
    .map((l) => l.english_name || l.name || "")
    .filter(Boolean)
    .slice(0, 3)

  const videos = (detail.videos?.results ?? [])
    .filter(
      (v) =>
        v.site === "YouTube" &&
        ["Trailer", "Teaser", "Clip", "Featurette"].includes(v.type)
    )
    .slice(0, 6)

  const primaryTrailer =
    videos.find((v) => v.type === "Trailer") ?? videos[0] ?? null

  const genres = detail.genres ?? []
  const rawKeywords = detail.keywords?.keywords ?? detail.keywords?.results ?? []
  const keywords = rawKeywords.map((k) => k.name).slice(0, 8)
  const reviews = (detail.reviews?.results ?? []).slice(0, 3)
  const imdbId = detail.imdb_id || detail.external_ids?.imdb_id || ""
  const originalTitleRaw = detail.original_title || detail.original_name || ""
  const originalTitle =
    originalTitleRaw && originalTitleRaw !== title ? originalTitleRaw : ""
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
    activeVideoKey,
    setActiveVideoKey,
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
      logoUrl,
      runtime,
      matchPct,
      maturity,
      cast,
      directors,
      writers,
      studios,
      languages,
      countryLabel: (detail.origin_country ?? []).join(", "),
      statusLabel: detail.status ?? "",
      formattedReleaseDate: formatFullDate(releaseDate),
      voteCountLabel: formatCompactCount(detail.vote_count),
      originalTitle,
      imdbUrl: imdbId ? `https://www.imdb.com/title/${imdbId}` : null,
      homepageUrl: detail.homepage || null,
      collectionName: detail.belongs_to_collection?.name ?? "",
      budgetLabel: formatCompactMoney(detail.budget),
      revenueLabel: formatCompactMoney(detail.revenue),
      genres,
      keywords,
      reviews,
      videos,
      primaryTrailer,
      recs,
      hasTvEpisodes: mediaType === "tv" && seasons.length > 0,
    },
  }
}
