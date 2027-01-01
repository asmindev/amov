import { Link } from "@tanstack/react-router"
import { useTranslation } from "react-i18next"
import { Button } from "@/components/ui/button"
import { cn } from "@/core/utils"
import { Icon } from "@/design-system/components/icon"
import type { MediaType } from "@/domain/types/media.types"
import { DetailAboutSection } from "./components/detail-about-section"
import { DetailCastSection } from "./components/detail-cast-section"
import { DetailEpisodesSection } from "./components/detail-episodes-section"
import { DetailHero } from "./components/detail-hero"
import { DetailMoreLikeThis } from "./components/detail-more-like-this"
import { DetailReviewsSection } from "./components/detail-reviews-section"
import { DetailTrailerDialog } from "./components/detail-trailer-dialog"
import { DetailTrailersSection } from "./components/detail-trailers-section"
import { useMovieDetail } from "./hooks/use-movie-detail"

interface MovieDetailPageProps {
  mediaId: string
  mediaType: MediaType
}

export function MovieDetailPage({ mediaId, mediaType }: MovieDetailPageProps) {
  const { t } = useTranslation()
  const {
    detail,
    isLoading,
    seasons,
    selectedSeason,
    setSelectedSeason,
    liked,
    toggleLike,
    activeVideoKey,
    setActiveVideoKey,
    mobileTab,
    setMobileTab,
    episodes,
    isEpisodesLoading,
    isSaved,
    isInWatchlist,
    toggleWatchlist,
    meta,
  } = useMovieDetail(mediaId, mediaType)

  if (isLoading) {
    return (
      <div className="flex min-h-[80vh] items-center justify-center bg-background">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-white/20 border-t-primary" />
      </div>
    )
  }

  if (!detail || !meta) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center gap-3 bg-background text-center">
        <Icon name="movie_off" size={44} className="text-muted-foreground" />
        <p className="text-base text-zinc-300">Title not found.</p>
        <Link
          to="/"
          className="text-sm font-medium text-primary hover:underline"
        >
          Back to Home
        </Link>
      </div>
    )
  }

  const {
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
    countryLabel,
    statusLabel,
    formattedReleaseDate,
    voteCountLabel,
    originalTitle,
    imdbUrl,
    homepageUrl,
    collectionName,
    budgetLabel,
    revenueLabel,
    genres,
    keywords,
    reviews,
    videos,
    primaryTrailer,
    recs,
    hasTvEpisodes,
  } = meta

  return (
    <div className="min-h-screen bg-background pb-24 text-foreground">
      <DetailHero
        detail={detail}
        mediaType={mediaType}
        title={title}
        releaseDate={releaseDate}
        backdropUrl={backdropUrl}
        posterUrl={posterUrl}
        logoUrl={logoUrl}
        runtime={runtime}
        seasonCount={seasons.length}
        selectedSeason={selectedSeason}
        matchPct={matchPct}
        maturity={maturity}
        hasTrailer={Boolean(primaryTrailer)}
        isSaved={isSaved}
        liked={liked}
        onToggleWatchlist={() =>
          toggleWatchlist({
            id: String(detail.id),
            type: mediaType,
            title,
            posterPath: detail.poster_path,
          })
        }
        onToggleLike={toggleLike}
        onOpenTrailer={() => {
          if (primaryTrailer) setActiveVideoKey(primaryTrailer.key)
        }}
      />

      <div className="mx-auto max-w-[1440px] space-y-12 px-4 pt-2 sm:px-6 lg:px-[4%]">
        {/* 2-Column Synopsis & Metadata */}
        <section className="flex flex-col gap-8 border-b border-border pb-10 md:flex-row md:items-start md:justify-between md:gap-12 lg:gap-16">
          <div className="max-w-2xl flex-1 space-y-3">
            {detail.tagline && (
              <p className="text-sm font-medium tracking-[0.02em] text-muted-foreground italic">
                “{detail.tagline}”
              </p>
            )}
            {detail.overview && (
              <p className="text-sm leading-7 tracking-[0.01em] text-zinc-200 sm:text-base">
                {detail.overview}
              </p>
            )}
            {collectionName && (
              <p className="pt-1 text-xs tracking-[0.02em] text-muted-foreground">
                Part of{" "}
                <span className="font-medium text-zinc-200">
                  {collectionName}
                </span>
              </p>
            )}
          </div>

          <dl className="w-full shrink-0 space-y-2.5 text-sm leading-relaxed md:w-[44%] lg:w-[42%]">
            {directors.length > 0 && (
              <div className="grid grid-cols-[110px_1fr] items-baseline gap-x-3">
                <dt className="text-zinc-500">
                  {mediaType === "tv" ? "Creators" : "Director"}
                </dt>
                <dd className="min-w-0 text-zinc-200">
                  {directors.join(", ")}
                </dd>
              </div>
            )}
            {cast.length > 0 && (
              <div className="grid grid-cols-[110px_1fr] items-baseline gap-x-3">
                <dt className="text-zinc-500">Cast</dt>
                <dd className="min-w-0 text-zinc-200">
                  {cast
                    .slice(0, 5)
                    .map((c) => c.name)
                    .join(", ")}
                </dd>
              </div>
            )}
            {genres.length > 0 && (
              <div className="grid grid-cols-[110px_1fr] items-baseline gap-x-3">
                <dt className="text-zinc-500">Genres</dt>
                <dd className="min-w-0 text-zinc-200">
                  {genres.map((g) => g.name).join(", ")}
                </dd>
              </div>
            )}
            {studios.length > 0 && (
              <div className="grid grid-cols-[110px_1fr] items-baseline gap-x-3">
                <dt className="text-zinc-500">
                  {mediaType === "tv" ? "Network" : "Studios"}
                </dt>
                <dd className="min-w-0 text-zinc-200">{studios.join(", ")}</dd>
              </div>
            )}
            {keywords.length > 0 && (
              <div className="grid grid-cols-[110px_1fr] items-baseline gap-x-3">
                <dt className="text-zinc-500">
                  {mediaType === "tv" ? "This show is" : "This movie is"}
                </dt>
                <dd className="min-w-0 text-zinc-200">{keywords.join(", ")}</dd>
              </div>
            )}
            {statusLabel && (
              <div className="grid grid-cols-[110px_1fr] items-baseline gap-x-3">
                <dt className="text-zinc-500">Status</dt>
                <dd className="min-w-0 text-zinc-200">
                  {statusLabel}
                  {voteCountLabel ? ` · ${voteCountLabel} votes` : ""}
                </dd>
              </div>
            )}
          </dl>
        </section>

        {/* Mobile Tabs (TV Only) */}
        {hasTvEpisodes && (
          <div className="flex border-b border-border md:hidden">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setMobileTab("episodes")}
              className={cn(
                "h-auto rounded-none border-b-2 px-4 py-3 text-xs font-bold tracking-[0.08em] uppercase",
                mobileTab === "episodes"
                  ? "border-primary text-foreground"
                  : "border-transparent text-muted-foreground"
              )}
            >
              {t("detail.episodes")}
            </Button>
            <Button
              type="button"
              variant="ghost"
              onClick={() => setMobileTab("similar")}
              className={cn(
                "h-auto rounded-none border-b-2 px-4 py-3 text-xs font-bold tracking-[0.08em] uppercase",
                mobileTab === "similar"
                  ? "border-primary text-foreground"
                  : "border-transparent text-muted-foreground"
              )}
            >
              {t("detail.moreLikeThis")}
            </Button>
          </div>
        )}

        {hasTvEpisodes && (
          <DetailEpisodesSection
            mediaId={detail.id}
            seasons={seasons}
            selectedSeason={selectedSeason}
            onSelectSeason={setSelectedSeason}
            episodes={episodes}
            isLoading={isEpisodesLoading}
            visibleOnMobile={mobileTab === "episodes"}
            fallbackImageUrl={backdropUrl || posterUrl}
          />
        )}

        <DetailCastSection cast={cast} />

        <DetailTrailersSection
          videos={videos}
          onSelectVideo={(key) => setActiveVideoKey(key)}
        />

        <DetailMoreLikeThis
          items={recs}
          mediaType={mediaType}
          visibleOnMobile={!hasTvEpisodes || mobileTab === "similar"}
          isInWatchlist={isInWatchlist}
          onToggleWatchlist={toggleWatchlist}
        />

        <DetailReviewsSection reviews={reviews} />

        <DetailAboutSection
          title={title}
          mediaType={mediaType}
          directors={directors}
          writers={writers}
          cast={cast}
          genres={genres}
          studios={studios}
          languages={languages}
          countryLabel={countryLabel}
          statusLabel={statusLabel}
          formattedReleaseDate={formattedReleaseDate}
          originalTitle={originalTitle}
          imdbUrl={imdbUrl}
          homepageUrl={homepageUrl}
          budgetLabel={budgetLabel}
          revenueLabel={revenueLabel}
          maturity={maturity}
        />
      </div>

      {activeVideoKey && (
        <DetailTrailerDialog
          open={Boolean(activeVideoKey)}
          onOpenChange={(open) => {
            if (!open) setActiveVideoKey(null)
          }}
          trailerKey={activeVideoKey}
          title={title}
        />
      )}
    </div>
  )
}
