import { useEffect, useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { Link } from "@tanstack/react-router"
import { APP_CONFIG } from "@/core/config/app.config"
import { cn, formatRating } from "@/core/utils"
import { Icon } from "@/design-system/components/icon"
import { MediaCard } from "@/design-system/components/media-card"
import { MediaCarousel } from "@/design-system/components/media-carousel"
import { getQualityLabel } from "@/domain/helpers/media-badges"
import { getTmdbImageUrl } from "@/domain/helpers/tmdb-image"
import { normalizeMediaItem } from "@/domain/types/media.types"
import { tmdbQueries } from "@/services/tmdb/tmdb.queries"
import { useLibraryStore } from "@/state/library.store"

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
  const heroBackdrop = activeHero
    ? getTmdbImageUrl(activeHero.backdropPath, "original")
    : null

  const continueItems = Object.entries(continueWatchingMap)
    .sort((a, b) => b[1].updatedAt - a[1].updatedAt)
    .slice(0, 12)

  return (
    <div className="min-h-screen pb-16">
      {/* ── Cinematic Hero Billboard ── */}
      <section className="relative h-[74vh] min-h-[520px] max-h-[820px] w-full overflow-hidden bg-black">
        {heroBackdrop && (
          <img
            key={activeHero.id}
            src={heroBackdrop}
            alt={activeHero.title}
            className="h-full w-full object-cover object-center opacity-85 transition-opacity duration-700"
          />
        )}

        <div className="absolute inset-0 bg-gradient-to-r from-[var(--ds-canvas)] via-[var(--ds-canvas)]/65 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-[var(--ds-canvas)] via-transparent to-black/50" />

        {activeHero ? (
          <div className="absolute inset-x-0 bottom-0 mx-auto max-w-[1600px] px-4 pb-12 sm:px-6 sm:pb-16 lg:px-10">
            <div className="max-w-2xl space-y-4">
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                <span className="rounded-md bg-[#e50914] px-2 py-0.5 text-[11px] font-bold tracking-wider text-white uppercase">
                  Trending
                </span>
                <span className="rounded-md bg-white/10 px-2 py-0.5 text-zinc-200 backdrop-blur">
                  {getQualityLabel(activeHero.popularity, activeHero.releaseDate)}
                </span>
                {activeHero.year && (
                  <span className="text-zinc-300">{activeHero.year}</span>
                )}
                {activeHero.rating > 0 && (
                  <span className="inline-flex items-center gap-1 text-amber-400">
                    <Icon name="star" filled size={14} />
                    {formatRating(activeHero.rating)}
                  </span>
                )}
              </div>

              <h1 className="font-heading text-3xl font-black tracking-tight text-white drop-shadow-md sm:text-5xl lg:text-6xl">
                {activeHero.title}
              </h1>

              {activeHero.overview && (
                <p className="line-clamp-3 text-sm leading-relaxed text-zinc-300 sm:text-base">
                  {activeHero.overview}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  to="/watch/$mediaType/$id"
                  params={{
                    mediaType: activeHero.mediaType,
                    id: String(activeHero.id),
                  }}
                  search={{}}
                  className="inline-flex items-center gap-2 rounded-lg bg-white px-6 py-3 text-sm font-bold text-black shadow-lg transition hover:bg-zinc-200"
                >
                  <Icon name="play_arrow" filled size={22} />
                  Play Now
                </Link>

                <Link
                  to="/movie/$movieId"
                  params={{ movieId: String(activeHero.id) }}
                  search={{ type: activeHero.mediaType }}
                  className="inline-flex items-center gap-2 rounded-lg bg-white/15 px-5 py-3 text-sm font-semibold text-white backdrop-blur-md ring-1 ring-white/20 transition hover:bg-white/25"
                >
                  <Icon name="info" size={20} />
                  More Info
                </Link>

                <button
                  type="button"
                  onClick={() =>
                    toggleWatchlist({
                      id: String(activeHero.id),
                      type: activeHero.mediaType,
                      title: activeHero.title,
                      posterPath: activeHero.posterPath,
                    })
                  }
                  aria-label="Toggle My List"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white ring-1 ring-white/20 backdrop-blur-md transition hover:bg-white/20"
                >
                  <Icon
                    name={
                      isInWatchlist(activeHero.mediaType, activeHero.id)
                        ? "check"
                        : "add"
                    }
                    size={22}
                  />
                </button>
              </div>
            </div>

            {/* Slide Indicators */}
            {heroItems.length > 1 && (
              <div className="mt-6 flex items-center gap-1.5">
                {heroItems.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    aria-label={`Show slide ${idx + 1}`}
                    onClick={() => setHeroIndex(idx)}
                    className={cn(
                      "h-1.5 rounded-full transition-all",
                      idx === heroIndex
                        ? "w-7 bg-[#e50914]"
                        : "w-2 bg-white/30 hover:bg-white/60"
                    )}
                  />
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="absolute inset-0 animate-pulse bg-zinc-900" />
        )}
      </section>

      {/* ── Content Rows ── */}
      <div className="-mt-6 relative z-10 space-y-10">
        {continueItems.length > 0 && (
          <MediaCarousel
            title="Continue Watching"
            subtitle="Pick up right where you left off"
            cardWidthClass="w-[240px] sm:w-[270px]"
          >
            {continueItems.map(([key, rec]) => {
              const ratio =
                rec.duration > 0 ? rec.currentTime / rec.duration : 0.1
              const thumb = getTmdbImageUrl(
                rec.backdropPath || rec.posterPath,
                "w780"
              )
              return (
                <div
                  key={key}
                  className="group relative w-[240px] shrink-0 snap-start overflow-hidden rounded-xl bg-[var(--ds-surface-1)] ring-1 ring-white/[0.08] sm:w-[270px]"
                >
                  <Link
                    to="/watch/$mediaType/$id"
                    params={{ mediaType: rec.mediaType, id: rec.mediaId }}
                    search={
                      rec.mediaType === "tv"
                        ? { s: rec.season, e: rec.episode }
                        : {}
                    }
                    className="relative block aspect-video w-full overflow-hidden bg-[var(--ds-surface-2)]"
                  >
                    {thumb && (
                      <img
                        src={thumb}
                        alt={rec.title}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-transparent" />
                    <div className="absolute inset-0 flex items-center justify-center opacity-0 transition group-hover:opacity-100">
                      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-black shadow-xl">
                        <Icon name="play_arrow" filled size={24} />
                      </span>
                    </div>
                    <div className="absolute inset-x-0 bottom-0 h-1 bg-white/20">
                      <div
                        className="h-full bg-[#e50914]"
                        style={{ width: `${Math.min(100, ratio * 100)}%` }}
                      />
                    </div>
                  </Link>
                  <div className="flex items-center justify-between gap-2 p-2.5">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-white">
                        {rec.title}
                      </p>
                      {rec.mediaType === "tv" && rec.season && rec.episode && (
                        <p className="text-xs text-zinc-400">
                          S{rec.season} · E{rec.episode}
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      aria-label="Remove from continue watching"
                      onClick={() => removeProgress(key)}
                      className="rounded-full p-1 text-zinc-500 transition hover:bg-white/10 hover:text-white"
                    >
                      <Icon name="close" size={16} />
                    </button>
                  </div>
                </div>
              )
            })}
          </MediaCarousel>
        )}

        <MediaCarousel
          title="Trending Movies"
          isLoading={trendingMovies.isLoading}
        >
          {(trendingMovies.data?.results ?? []).map((item) => (
            <MediaCard
              key={item.id}
              media={normalizeMediaItem(item, "movie")}
              className="w-[155px] shrink-0 snap-start sm:w-[178px] md:w-[195px]"
            />
          ))}
        </MediaCarousel>

        <MediaCarousel
          title="Trending Series"
          isLoading={trendingTv.isLoading}
        >
          {(trendingTv.data?.results ?? []).map((item) => (
            <MediaCard
              key={item.id}
              media={normalizeMediaItem(item, "tv")}
              className="w-[155px] shrink-0 snap-start sm:w-[178px] md:w-[195px]"
            />
          ))}
        </MediaCarousel>

        <MediaCarousel
          title="Popular on amov"
          isLoading={popularMovies.isLoading}
        >
          {(popularMovies.data?.results ?? []).map((item) => (
            <MediaCard
              key={item.id}
              media={normalizeMediaItem(item, "movie")}
              className="w-[155px] shrink-0 snap-start sm:w-[178px] md:w-[195px]"
            />
          ))}
        </MediaCarousel>

        <MediaCarousel
          title="Top Rated"
          isLoading={topRated.isLoading}
        >
          {(topRated.data?.results ?? []).map((item) => (
            <MediaCard
              key={item.id}
              media={normalizeMediaItem(item, "movie")}
              className="w-[155px] shrink-0 snap-start sm:w-[178px] md:w-[195px]"
            />
          ))}
        </MediaCarousel>

        <MediaCarousel
          title="Action & Adventure"
          isLoading={actionMovies.isLoading}
          action={
            <Link
              to="/discover"
              search={{ genres: [28] }}
              className="text-xs font-semibold text-zinc-400 transition hover:text-white"
            >
              See All
            </Link>
          }
        >
          {(actionMovies.data?.results ?? []).map((item) => (
            <MediaCard
              key={item.id}
              media={normalizeMediaItem(item, "movie")}
              className="w-[155px] shrink-0 snap-start sm:w-[178px] md:w-[195px]"
            />
          ))}
        </MediaCarousel>
      </div>
    </div>
  )
}
