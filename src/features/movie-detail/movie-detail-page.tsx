import { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { Link } from "@tanstack/react-router"
import { Button } from "@/components/ui/button"
import { cn } from "@/core/utils"
import { Icon } from "@/design-system/components/icon"
import { getMaturityLabel, getQualityLabel } from "@/domain/helpers/media-badges"
import { getTmdbImageUrl } from "@/domain/helpers/tmdb-image"
import type { MediaType } from "@/domain/types/media.types"
import { tmdbQueries } from "@/services/tmdb/tmdb.queries"
import { useLibraryStore } from "@/state/library.store"
import { DetailAboutSection } from "./components/detail-about-section"
import { DetailCastSection } from "./components/detail-cast-section"
import { DetailEpisodesSection } from "./components/detail-episodes-section"
import { DetailHero } from "./components/detail-hero"
import { DetailMoreLikeThis } from "./components/detail-more-like-this"
import { DetailTrailerDialog } from "./components/detail-trailer-dialog"

interface MovieDetailPageProps {
  mediaId: string
  mediaType: MediaType
}

export function MovieDetailPage({ mediaId, mediaType }: MovieDetailPageProps) {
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

  if (isLoading) {
    return (
      <div className="flex min-h-[80vh] items-center justify-center bg-background">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-white/20 border-t-primary" />
      </div>
    )
  }

  if (!detail) {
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
  const matchPct =
    detail.vote_average > 0
      ? Math.min(99, Math.round(detail.vote_average * 10 + 14))
      : 94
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

  const hasTvEpisodes = mediaType === "tv" && seasons.length > 0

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
        onToggleLike={() => setLiked((prev) => !prev)}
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
            episodes={seasonQuery.data?.episodes ?? []}
            isLoading={seasonQuery.isLoading}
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
