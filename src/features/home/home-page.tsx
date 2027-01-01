import { useEffect, useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { APP_CONFIG } from "@/core/config/app.config"
import { MediaCard } from "@/design-system/components/media-card"
import { MediaCarousel } from "@/design-system/components/media-carousel"
import { normalizeMediaItem } from "@/domain/types/media.types"
import { tmdbQueries } from "@/services/tmdb/tmdb.queries"
import { useLibraryStore } from "@/state/library.store"
import { HomeContinueWatching } from "./components/home-continue-watching"
import { HomeHero } from "./components/home-hero"
import { HomeMediaRail } from "./components/home-media-rail"

export function HomePage() {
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

  const continueItems = Object.entries(continueWatchingMap)
    .sort((a, b) => b[1].updatedAt - a[1].updatedAt)
    .slice(0, 12)

  return (
    <div className="min-h-screen bg-background pb-20">
      <HomeHero
        activeHero={activeHero}
        isSaved={
          activeHero
            ? isInWatchlist(activeHero.mediaType, activeHero.id)
            : false
        }
        onToggleWatchlist={toggleWatchlist}
      />

      <div className="relative z-20 space-y-9 md:-mt-24 md:space-y-12">
        <HomeContinueWatching
          items={continueItems}
          onRemoveProgress={removeProgress}
        />

        <MediaCarousel
          title="Top 10 Movies Today"
          isLoading={popularMovies.isLoading}
        >
          {(popularMovies.data?.results ?? []).slice(0, 10).map((item, idx) => (
            <MediaCard
              key={item.id}
              media={normalizeMediaItem(item, "movie")}
              variant="top10"
              rank={idx + 1}
            />
          ))}
        </MediaCarousel>

        <HomeMediaRail
          title="Trending Now"
          items={trendingMovies.data?.results ?? []}
          mediaType="movie"
          isLoading={trendingMovies.isLoading}
          recentlyAddedCount={3}
        />

        <HomeMediaRail
          title="Popular Series"
          items={trendingTv.data?.results ?? []}
          mediaType="tv"
          isLoading={trendingTv.isLoading}
        />

        <HomeMediaRail
          title="Popular on amov"
          items={popularMovies.data?.results ?? []}
          mediaType="movie"
          isLoading={popularMovies.isLoading}
        />

        <HomeMediaRail
          title="Critically Acclaimed"
          items={topRated.data?.results ?? []}
          mediaType="movie"
          isLoading={topRated.isLoading}
        />

        <HomeMediaRail
          title="Action & Adventure"
          items={actionMovies.data?.results ?? []}
          mediaType="movie"
          isLoading={actionMovies.isLoading}
          className="pb-6"
        />
      </div>
    </div>
  )
}
