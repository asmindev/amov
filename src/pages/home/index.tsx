import { useState } from "react"
import type { UseQueryResult } from "@tanstack/react-query"
import { QuickViewModal } from "@/components/quick-view-modal"
import { usePageMeta } from "@/hooks/use-page-meta"
import type { Movie, MovieList } from "@/types/movie.types"
import { useTrendingMovies } from "./hooks/use-trending-movies"
import { useTopRatedMovies } from "./hooks/use-top-rated-movies"
import { useNetflixMovies } from "./hooks/use-netflix-movies"
import { useNetflixTv } from "./hooks/use-netflix-tv"
import { useTrendingTv } from "./hooks/use-trending-tv"
import { useGenreMovies } from "./hooks/use-genre-movies"
import { HeroBanner } from "./partials/hero-banner"
import { TrendingSection } from "./partials/trending-section"
import { ContinueWatchingSection } from "./partials/continue-watching-section"
import {
  HeroBannerSkeleton,
  TrendingSectionSkeleton,
} from "./partials/skeletons"

interface HomeMediaRowProps {
  title: string
  query: UseQueryResult<MovieList>
  showRank?: boolean
  maxItems?: number
  onQuickView: (movie: Movie) => void
}

function HomeMediaRow({
  title,
  query,
  showRank = false,
  maxItems,
  onQuickView,
}: HomeMediaRowProps) {
  if (query.isPending) {
    return <TrendingSectionSkeleton />
  }

  if (query.isError) {
    return (
      <div className="flex items-center justify-between border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-red-200">
        <span>Failed to load {title}.</span>
        <button
          type="button"
          onClick={() => void query.refetch()}
          className="font-semibold underline hover:text-white"
        >
          Retry
        </button>
      </div>
    )
  }

  const results = query.data?.results ?? []
  if (results.length === 0) return null

  return (
    <TrendingSection
      title={title}
      movies={results}
      showRank={showRank}
      maxItems={maxItems}
      onQuickView={onQuickView}
    />
  )
}

export default function HomePage() {
  usePageMeta({
    title: "Home",
    description:
      "Stream movies and TV shows for free. Discover trending, top-rated, popular, and Netflix content.",
    image:
      "https://res.cloudinary.com/dph249ste/image/upload/v1784915520/ChatGPT_Image_Jul_25_2026_01_50_53_AM_iqb4vu.png",
  })

  const [quickViewMovie, setQuickViewMovie] = useState<Movie | null>(null)

  const trending = useTrendingMovies()
  const netflix = useNetflixMovies()
  const netflixTv = useNetflixTv()
  const trendingTv = useTrendingTv()
  const topRated = useTopRatedMovies()
  const actionMovies = useGenreMovies("28")
  const scifiMovies = useGenreMovies("878")
  const thrillerMovies = useGenreMovies("53")

  const heroMovies = trending.data?.results ?? []

  return (
    <div className="flex min-h-svh flex-col bg-[#141414] pb-20">
      {trending.isPending ? (
        <HeroBannerSkeleton />
      ) : heroMovies.length > 0 ? (
        <HeroBanner movies={heroMovies} onMoreInfo={setQuickViewMovie} />
      ) : null}

      <div className="relative z-10 w-full space-y-8 px-4 md:-mt-20 md:space-y-10 md:px-12">
        <ContinueWatchingSection onQuickView={setQuickViewMovie} />

        <HomeMediaRow
          title="Top 10 Movies Today"
          query={trending}
          showRank
          maxItems={10}
          onQuickView={setQuickViewMovie}
        />

        <HomeMediaRow
          title="Netflix Originals — Movies"
          query={netflix}
          onQuickView={setQuickViewMovie}
        />

        <HomeMediaRow
          title="Netflix Originals — TV Shows"
          query={netflixTv}
          onQuickView={setQuickViewMovie}
        />

        <HomeMediaRow
          title="Trending TV Shows"
          query={trendingTv}
          onQuickView={setQuickViewMovie}
        />

        <HomeMediaRow
          title="Critically Acclaimed"
          query={topRated}
          onQuickView={setQuickViewMovie}
        />

        <HomeMediaRow
          title="Action & Adventure"
          query={actionMovies}
          onQuickView={setQuickViewMovie}
        />

        <HomeMediaRow
          title="Sci-Fi & Fantasy"
          query={scifiMovies}
          onQuickView={setQuickViewMovie}
        />

        <HomeMediaRow
          title="Thrillers"
          query={thrillerMovies}
          onQuickView={setQuickViewMovie}
        />
      </div>

      <QuickViewModal
        movie={quickViewMovie}
        open={Boolean(quickViewMovie)}
        onOpenChange={(open) => {
          if (!open) setQuickViewMovie(null)
        }}
      />
    </div>
  )
}
