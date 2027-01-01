import { useTranslation } from "react-i18next"
import { MediaCard } from "@/design-system/components/media-card"
import { MediaCarousel } from "@/design-system/components/media-carousel"
import { HomeContinueWatching } from "./components/home-continue-watching"
import { HomeHero } from "./components/home-hero"
import { HomeMediaRail } from "./components/home-media-rail"
import { useHomePage } from "./hooks/use-home-page"

export function HomePage() {
  const { t } = useTranslation()
  const {
    activeHero,
    heroLogoUrl,
    isHeroSaved,
    continueItems,
    top10Movies,
    isPopularLoading,
    trendingMovies,
    isTrendingMoviesLoading,
    trendingTv,
    isTrendingTvLoading,
    popularMovies,
    topRated,
    isTopRatedLoading,
    actionMovies,
    isActionMoviesLoading,
    removeProgress,
    toggleWatchlist,
  } = useHomePage()

  return (
    <div className="min-h-screen bg-background pb-20">
      <HomeHero
        activeHero={activeHero}
        heroLogoUrl={heroLogoUrl}
        isSaved={isHeroSaved}
        onToggleWatchlist={toggleWatchlist}
      />

      <div className="relative z-20 space-y-9 md:-mt-24 md:space-y-12">
        <HomeContinueWatching
          items={continueItems}
          onRemoveProgress={removeProgress}
        />

        <MediaCarousel
          title={t("home.top10Movies")}
          isLoading={isPopularLoading}
        >
          {top10Movies.map((media, idx) => (
            <MediaCard
              key={media.id}
              media={media}
              variant="top10"
              rank={idx + 1}
            />
          ))}
        </MediaCarousel>

        <HomeMediaRail
          title={t("home.trendingNow")}
          items={trendingMovies}
          mediaType="movie"
          isLoading={isTrendingMoviesLoading}
          recentlyAddedCount={3}
        />

        <HomeMediaRail
          title={t("home.popularSeries")}
          items={trendingTv}
          mediaType="tv"
          isLoading={isTrendingTvLoading}
        />

        <HomeMediaRail
          title={t("home.popularOnAmov")}
          items={popularMovies}
          mediaType="movie"
          isLoading={isPopularLoading}
        />

        <HomeMediaRail
          title={t("home.criticallyAcclaimed")}
          items={topRated}
          mediaType="movie"
          isLoading={isTopRatedLoading}
        />

        <HomeMediaRail
          title={t("home.actionAdventure")}
          items={actionMovies}
          mediaType="movie"
          isLoading={isActionMoviesLoading}
          className="pb-6"
        />
      </div>
    </div>
  )
}
