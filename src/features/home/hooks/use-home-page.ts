import { useEffect, useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { APP_CONFIG } from "@/core/config/app.config"
import { normalizeMediaItem } from "@/domain/types/media.types"
import { tmdbQueries } from "@/services/tmdb/tmdb.queries"
import { useLibraryStore } from "@/state/library.store"
import { usePreferencesStore } from "@/state/preferences.store"

export function useHomePage() {
  usePreferencesStore((s) => s.language)
  const [heroIndex, setHeroIndex] = useState(0)

  const trendingAll = useQuery(tmdbQueries.trending("all", 1))
  const trendingMovies = useQuery(tmdbQueries.trending("movie", 1))
  const trendingTv = useQuery(tmdbQueries.trending("tv", 1))
  const popularMovies = useQuery(tmdbQueries.popular(1))
  const topRated = useQuery(tmdbQueries.topRated(1))
  const actionMovies = useQuery(tmdbQueries.genreFeed("movie", 28, 1))

  const continueWatchingMap = useLibraryStore((s) => s.continueWatching)
  const removeProgress = useLibraryStore((s) => s.removeProgress)
  const toggleWatchlist = useLibraryStore((s) => s.toggleWatchlist)
  const isInWatchlist = useLibraryStore((s) => s.isInWatchlist)

  const heroItems = (trendingAll.data?.results ?? [])
    .filter((i) => i.media_type === "movie" || i.media_type === "tv")
    .filter((i) => Boolean(i.backdrop_path))
    .slice(0, APP_CONFIG.heroMaxVisible)
    .map((i) => normalizeMediaItem(i))

  useEffect(() => {
    if (heroItems.length <= 1) return
    const timer = setInterval(() => {
      setHeroIndex((prev) => (prev + 1) % heroItems.length)
    }, APP_CONFIG.heroSlideIntervalMs)
    return () => clearInterval(timer)
  }, [heroItems.length])

  const activeHero = heroItems[heroIndex % Math.max(1, heroItems.length)]

  const heroLogoQuery = useQuery({
    ...tmdbQueries.logo(
      activeHero?.mediaType ?? "movie",
      activeHero?.id ?? 0
    ),
    enabled: Boolean(activeHero),
  })

  const continueItems = Object.entries(continueWatchingMap)
    .sort((a, b) => b[1].updatedAt - a[1].updatedAt)
    .slice(0, 12)

  return {
    activeHero,
    heroLogoUrl: heroLogoQuery.data ?? null,
    isHeroSaved: activeHero
      ? isInWatchlist(activeHero.mediaType, activeHero.id)
      : false,
    continueItems,
    top10Movies: (popularMovies.data?.results ?? [])
      .slice(0, 10)
      .map((item) => normalizeMediaItem(item, "movie")),
    isPopularLoading: popularMovies.isLoading,
    trendingMovies: trendingMovies.data?.results ?? [],
    isTrendingMoviesLoading: trendingMovies.isLoading,
    trendingTv: trendingTv.data?.results ?? [],
    isTrendingTvLoading: trendingTv.isLoading,
    popularMovies: popularMovies.data?.results ?? [],
    topRated: topRated.data?.results ?? [],
    isTopRatedLoading: topRated.isLoading,
    actionMovies: actionMovies.data?.results ?? [],
    isActionMoviesLoading: actionMovies.isLoading,
    removeProgress,
    toggleWatchlist,
  }
}
