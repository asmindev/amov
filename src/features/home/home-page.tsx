import { useEffect, useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { Link } from "@tanstack/react-router"
import { APP_CONFIG } from "@/core/config/app.config"
import { cn } from "@/core/utils"
import { Icon } from "@/design-system/components/icon"
import { MediaCard } from "@/design-system/components/media-card"
import { MediaCarousel } from "@/design-system/components/media-carousel"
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
  const heroPoster = activeHero
    ? getTmdbImageUrl(activeHero.posterPath || activeHero.backdropPath, "w780")
    : null

  const continueItems = Object.entries(continueWatchingMap)
    .sort((a, b) => b[1].updatedAt - a[1].updatedAt)
    .slice(0, 12)

  return (
    <div className="min-h-screen bg-[#141414] pb-20">
      {/* ── DESKTOP HERO BILLBOARD ── */}
      <section className="relative hidden h-[82vh] min-h-[560px] max-h-[840px] w-full overflow-hidden bg-black md:block">
        {heroBackdrop && (
          <img
            key={activeHero.id}
            src={heroBackdrop}
            alt={activeHero.title}
            className="h-full w-full object-cover object-center transition-opacity duration-700"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-r from-[#141414]/90 via-[#141414]/40 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#141414] via-transparent to-black/35" />

        {activeHero && (
          <div className="absolute inset-x-0 bottom-[18%] px-6 lg:px-[4%]">
            <div className="max-w-[560px] space-y-5">
              <div className="flex items-center gap-2 text-xs font-medium tracking-[0.18em] text-zinc-200 uppercase">
                <span className="inline-flex h-5 w-5 items-center justify-center rounded-[2px] bg-[#e50914] text-[11px] font-black text-white">
                  A
                </span>
                <span>{activeHero.mediaType === "tv" ? "Series" : "Film"}</span>
              </div>

              <h1 className="text-4xl leading-[1.12] font-bold tracking-[0.005em] text-white drop-shadow-lg lg:text-6xl">
                {activeHero.title}
              </h1>

              {activeHero.overview && (
                <p className="line-clamp-3 text-sm leading-7 tracking-[0.01em] text-zinc-100/95 drop-shadow lg:text-base">
                  {activeHero.overview}
                </p>
              )}

              <div className="flex items-center gap-3 pt-1">
                <Link
                  to="/watch/$mediaType/$id"
                  params={{
                    mediaType: activeHero.mediaType,
                    id: String(activeHero.id),
                  }}
                  search={{}}
                  className="inline-flex h-11 items-center gap-2 rounded-[4px] bg-white px-6 text-base font-bold text-black transition hover:bg-white/80"
                >
                  <Icon name="play_arrow" filled size={26} />
                  Play
                </Link>

                <Link
                  to="/movie/$movieId"
                  params={{ movieId: String(activeHero.id) }}
                  search={{ type: activeHero.mediaType }}
                  className="inline-flex h-11 items-center gap-2 rounded-[4px] bg-[#6d6d6e]/70 px-6 text-base font-bold text-white backdrop-blur-sm transition hover:bg-[#6d6d6e]/50"
                >
                  <Icon name="info" size={22} />
                  More Info
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* Iconic Netflix Right-Edge Maturity Rating Pill */}
        {activeHero && (
          <div className="absolute right-0 bottom-[22%] border-l-3 border-white/80 bg-[#333333]/65 py-1.5 pr-8 pl-3 text-sm font-semibold text-white backdrop-blur-sm">
            13+
          </div>
        )}
      </section>

      {/* ── MOBILE HERO CARD (Netflix Mobile App Pattern) ── */}
      <section className="px-4 pt-20 pb-6 md:hidden">
        {activeHero ? (
          <div className="relative mx-auto max-w-sm overflow-hidden rounded-xl border border-white/15 bg-[#181818] shadow-2xl">
            <Link
              to="/movie/$movieId"
              params={{ movieId: String(activeHero.id) }}
              search={{ type: activeHero.mediaType }}
              className="block aspect-[3/4] w-full"
            >
              {heroPoster && (
                <img
                  src={heroPoster}
                  alt={activeHero.title}
                  className="h-full w-full object-cover"
                />
              )}
            </Link>
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/95 via-black/25 to-transparent" />

            <div className="absolute inset-x-0 bottom-0 p-5 text-center">
              <h1 className="text-xl leading-snug font-bold tracking-[0.01em] text-white">
                {activeHero.title}
              </h1>
              <p className="mt-1.5 text-xs tracking-[0.02em] text-zinc-300">
                {activeHero.mediaType === "tv" ? "Series" : "Movie"}
                {activeHero.year ? ` · ${activeHero.year}` : ""}
                {activeHero.rating > 0
                  ? ` · ★ ${activeHero.rating.toFixed(1)}`
                  : ""}
              </p>

              <div className="mt-3.5 grid grid-cols-2 gap-2.5">
                <Link
                  to="/watch/$mediaType/$id"
                  params={{
                    mediaType: activeHero.mediaType,
                    id: String(activeHero.id),
                  }}
                  search={{}}
                  className="inline-flex h-10 items-center justify-center gap-1.5 rounded-[4px] bg-white text-sm font-bold text-black"
                >
                  <Icon name="play_arrow" filled size={22} />
                  Play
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
                  className="inline-flex h-10 items-center justify-center gap-1.5 rounded-[4px] bg-[#2a2a2a]/90 text-sm font-semibold text-white"
                >
                  <Icon
                    name={
                      isInWatchlist(activeHero.mediaType, activeHero.id)
                        ? "check"
                        : "add"
                    }
                    size={20}
                  />
                  My List
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="mx-auto aspect-[3/4] max-w-sm animate-pulse rounded-xl bg-[#232323]" />
        )}
      </section>

      {/* ── CONTENT RAILS ── */}
      <div className="relative z-20 space-y-9 md:-mt-24 md:space-y-12">
        {continueItems.length > 0 && (
          <MediaCarousel title="Continue Watching">
            {continueItems.map(([key, rec]) => {
              const ratio =
                rec.duration > 0 ? rec.currentTime / rec.duration : 0.1
              const media = {
                id: Number(rec.mediaId),
                mediaType: rec.mediaType,
                title: rec.title,
                originalTitle: rec.title,
                overview: "",
                posterPath: rec.posterPath,
                backdropPath: rec.backdropPath,
                releaseDate: "",
                year: "",
                rating: 0,
                popularity: 100,
                genreIds: [],
              }
              return (
                <MediaCard
                  key={key}
                  media={media}
                  variant="continue-watching"
                  progressRatio={ratio}
                  episodeLabel={
                    rec.mediaType === "tv" && rec.season && rec.episode
                      ? `S${rec.season}:E${rec.episode}`
                      : undefined
                  }
                  onRemoveProgress={() => removeProgress(key)}
                />
              )
            })}
          </MediaCarousel>
        )}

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

        <MediaCarousel
          title="Trending Now"
          isLoading={trendingMovies.isLoading}
        >
          {(trendingMovies.data?.results ?? []).map((item, idx) => {
            const media = normalizeMediaItem(item, "movie")
            return (
              <div key={item.id} className="shrink-0">
                <MediaCard
                  media={media}
                  variant="landscape"
                  recentlyAdded={idx < 3}
                  className="hidden md:block"
                />
                <MediaCard
                  media={media}
                  variant="portrait"
                  recentlyAdded={idx < 3}
                  className="w-[114px] md:hidden"
                />
              </div>
            )
          })}
        </MediaCarousel>

        <MediaCarousel
          title="Popular Series"
          isLoading={trendingTv.isLoading}
        >
          {(trendingTv.data?.results ?? []).map((item) => {
            const media = normalizeMediaItem(item, "tv")
            return (
              <div key={item.id} className="shrink-0">
                <MediaCard
                  media={media}
                  variant="landscape"
                  className="hidden md:block"
                />
                <MediaCard
                  media={media}
                  variant="portrait"
                  className="w-[114px] md:hidden"
                />
              </div>
            )
          })}
        </MediaCarousel>

        <MediaCarousel
          title="Popular on amov"
          isLoading={popularMovies.isLoading}
        >
          {(popularMovies.data?.results ?? []).map((item) => {
            const media = normalizeMediaItem(item, "movie")
            return (
              <div key={item.id} className="shrink-0">
                <MediaCard
                  media={media}
                  variant="landscape"
                  className="hidden md:block"
                />
                <MediaCard
                  media={media}
                  variant="portrait"
                  className="w-[114px] md:hidden"
                />
              </div>
            )
          })}
        </MediaCarousel>

        <MediaCarousel
          title="Critically Acclaimed"
          isLoading={topRated.isLoading}
        >
          {(topRated.data?.results ?? []).map((item) => {
            const media = normalizeMediaItem(item, "movie")
            return (
              <div key={item.id} className="shrink-0">
                <MediaCard
                  media={media}
                  variant="landscape"
                  className="hidden md:block"
                />
                <MediaCard
                  media={media}
                  variant="portrait"
                  className="w-[114px] md:hidden"
                />
              </div>
            )
          })}
        </MediaCarousel>

        <MediaCarousel
          title="Action & Adventure"
          isLoading={actionMovies.isLoading}
          className={cn("pb-6")}
        >
          {(actionMovies.data?.results ?? []).map((item) => {
            const media = normalizeMediaItem(item, "movie")
            return (
              <div key={item.id} className="shrink-0">
                <MediaCard
                  media={media}
                  variant="landscape"
                  className="hidden md:block"
                />
                <MediaCard
                  media={media}
                  variant="portrait"
                  className="w-[114px] md:hidden"
                />
              </div>
            )
          })}
        </MediaCarousel>
      </div>
    </div>
  )
}
