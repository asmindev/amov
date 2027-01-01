import { Link } from "@tanstack/react-router"
import { Button } from "@/components/ui/button"
import { cn } from "@/core/utils"
import { Icon } from "@/design-system/components/icon"
import type { MediaType } from "@/domain/types/media.types"
import { DetailAboutSection } from "./components/detail-about-section"
import { DetailCastSection } from "./components/detail-cast-section"
import { DetailEpisodesSection } from "./components/detail-episodes-section"
import { DetailHero } from "./components/detail-hero"
import { DetailMoreLikeThis } from "./components/detail-more-like-this"
import { DetailTrailerDialog } from "./components/detail-trailer-dialog"
import { useMovieDetail } from "./hooks/use-movie-detail"

interface MovieDetailPageProps {
  mediaId: string
  mediaType: MediaType
}

export function MovieDetailPage({ mediaId, mediaType }: MovieDetailPageProps) {
  const {
    detail,
    isLoading,
    seasons,
    selectedSeason,
    setSelectedSeason,
    liked,
    toggleLike,
    trailerOpen,
    setTrailerOpen,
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
    runtime,
    matchPct,
    quality,
    maturity,
    cast,
    genres,
    trailer,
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
        runtime={runtime}
        seasonCount={seasons.length}
        selectedSeason={selectedSeason}
        matchPct={matchPct}
        quality={quality}
        maturity={maturity}
        hasTrailer={Boolean(trailer)}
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
        onOpenTrailer={() => setTrailerOpen(true)}
      />

      <div className="mx-auto max-w-[1440px] space-y-12 px-4 pt-2 sm:px-6 lg:px-[4%]">
        {/* 2-Column Synopsis & Metadata */}
        <section className="grid grid-cols-1 gap-8 border-b border-border pb-10 md:grid-cols-3">
          <div className="space-y-3 md:col-span-2">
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
          </div>

          <div className="space-y-3 text-sm leading-relaxed text-muted-foreground">
            {cast.length > 0 && (
              <p>
                <span className="text-zinc-500">Cast: </span>
                <span className="text-zinc-200">
                  {cast
                    .slice(0, 5)
                    .map((c) => c.name)
                    .join(", ")}
                </span>
              </p>
            )}
            {genres.length > 0 && (
              <p>
                <span className="text-zinc-500">Genres: </span>
                <span className="text-zinc-200">
                  {genres.map((g) => g.name).join(", ")}
                </span>
              </p>
            )}
            <p>
              <span className="text-zinc-500">Quality: </span>
              <span className="text-zinc-200">{quality}</span>
            </p>
          </div>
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
              Episodes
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
              More Like This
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
          />
        )}

        <DetailCastSection cast={cast} />

        <DetailMoreLikeThis
          items={recs}
          mediaType={mediaType}
          visibleOnMobile={!hasTvEpisodes || mobileTab === "similar"}
          isInWatchlist={isInWatchlist}
          onToggleWatchlist={toggleWatchlist}
        />

        <DetailAboutSection
          title={title}
          cast={cast}
          genres={genres}
          maturity={maturity}
        />
      </div>

      {trailer && (
        <DetailTrailerDialog
          open={trailerOpen}
          onOpenChange={setTrailerOpen}
          trailerKey={trailer.key}
          title={title}
        />
      )}
    </div>
  )
}
