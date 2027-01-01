import { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { Link } from "@tanstack/react-router"
import { cn, formatRuntime, formatYear } from "@/core/utils"
import { Icon } from "@/design-system/components/icon"
import { MediaCard } from "@/design-system/components/media-card"
import { getMaturityLabel, getQualityLabel } from "@/domain/helpers/media-badges"
import { getTmdbImageUrl } from "@/domain/helpers/tmdb-image"
import { normalizeMediaItem, type MediaType } from "@/domain/types/media.types"
import { tmdbQueries } from "@/services/tmdb/tmdb.queries"
import { useLibraryStore } from "@/state/library.store"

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
  const [mobileTab, setMobileTab] = useState<"episodes" | "similar">(
    mediaType === "tv" ? "episodes" : "similar"
  )

  const seasonQuery = useQuery({
    ...tmdbQueries.season(mediaId, selectedSeason),
    enabled: mediaType === "tv" && seasons.length > 0,
  })

  const toggleWatchlist = useLibraryStore((s) => s.toggleWatchlist)
  const isSaved = useLibraryStore((s) => s.isInWatchlist(mediaType, mediaId))

  if (isLoading) {
    return (
      <div className="flex min-h-[75vh] items-center justify-center bg-[#141414]">
        <div className="h-9 w-9 animate-spin rounded-full border-2 border-white/20 border-t-[#e50914]" />
      </div>
    )
  }

  if (!detail) {
    return (
      <div className="flex min-h-[65vh] flex-col items-center justify-center gap-3 bg-[#141414] text-center">
        <Icon name="movie_off" size={40} className="text-zinc-500" />
        <p className="text-zinc-300">Title not found.</p>
        <Link to="/" className="text-sm font-semibold text-[#e50914] hover:underline">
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
  const runtime = detail.runtime ?? detail.episode_run_time?.[0] ?? null
  const matchPct =
    detail.vote_average > 0
      ? Math.min(99, Math.round(detail.vote_average * 10 + 14))
      : 94
  const quality = getQualityLabel(detail.popularity, releaseDate)
  const maturity = getMaturityLabel(detail.adult)
  const cast = detail.credits?.cast?.slice(0, 6) ?? []
  const recs = (
    detail.recommendations?.results?.length
      ? detail.recommendations.results
      : detail.similar?.results ?? []
  ).slice(0, 12)

  return (
    <div className="min-h-screen bg-[#141414] pb-20 md:pt-16">
      <div className="mx-auto max-w-[1024px] overflow-hidden bg-[#181818] shadow-2xl md:my-6 md:rounded-[6px]">
        {/* ── 16:9 Backdrop Banner ── */}
        <div className="relative aspect-video w-full bg-black">
          {backdropUrl && (
            <img
              src={backdropUrl}
              alt={title}
              className="h-full w-full object-cover"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#181818] via-[#181818]/20 to-black/30" />

          {/* Desktop Floating Action Controls */}
          <div className="absolute inset-x-0 bottom-6 hidden px-8 md:block lg:px-12">
            <h1 className="mb-4 max-w-2xl text-3xl font-extrabold tracking-tight text-white drop-shadow-lg lg:text-5xl">
              {title}
            </h1>
            <div className="flex items-center gap-3">
              <Link
                to="/watch/$mediaType/$id"
                params={{ mediaType, id: String(detail.id) }}
                search={mediaType === "tv" ? { s: selectedSeason, e: 1 } : {}}
                className="inline-flex h-10 items-center gap-2 rounded-[4px] bg-white px-7 text-sm font-bold text-black transition hover:bg-white/80"
              >
                <Icon name="play_arrow" filled size={24} />
                Play
              </Link>

              <button
                type="button"
                aria-label={isSaved ? "Remove from My List" : "Add to My List"}
                onClick={() =>
                  toggleWatchlist({
                    id: String(detail.id),
                    type: mediaType,
                    title,
                    posterPath: detail.poster_path,
                  })
                }
                className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-zinc-400 bg-[#181818]/60 text-white transition hover:border-white"
              >
                <Icon name={isSaved ? "check" : "add"} size={20} />
              </button>
            </div>
          </div>
        </div>

        {/* ── Mobile Header Actions ── */}
        <div className="space-y-3 px-4 pt-3 md:hidden">
          <h1 className="text-2xl font-extrabold tracking-tight text-white">
            {title}
          </h1>

          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
            <span className="text-[#46d369]">{matchPct}% Match</span>
            {releaseDate && (
              <span className="text-zinc-300">{formatYear(releaseDate)}</span>
            )}
            <span className="border border-zinc-600 px-1 text-[10px] text-zinc-300">
              {maturity}
            </span>
            {runtime && (
              <span className="text-zinc-300">{formatRuntime(runtime)}</span>
            )}
            <span className="rounded-[2px] border border-zinc-500 px-1 text-[10px] text-zinc-300">
              {quality}
            </span>
          </div>

          <Link
            to="/watch/$mediaType/$id"
            params={{ mediaType, id: String(detail.id) }}
            search={mediaType === "tv" ? { s: selectedSeason, e: 1 } : {}}
            className="flex h-11 w-full items-center justify-center gap-2 rounded-[4px] bg-white text-sm font-bold text-black"
          >
            <Icon name="play_arrow" filled size={24} />
            Play
          </Link>

          <button
            type="button"
            onClick={() =>
              toggleWatchlist({
                id: String(detail.id),
                type: mediaType,
                title,
                posterPath: detail.poster_path,
              })
            }
            className="flex h-10 w-full items-center justify-center gap-2 rounded-[4px] bg-[#2a2a2a] text-sm font-semibold text-white"
          >
            <Icon name={isSaved ? "check" : "add"} size={20} />
            {isSaved ? "In My List" : "My List"}
          </button>
        </div>

        {/* ── Netflix 2-Column Metadata Split ── */}
        <div className="grid grid-cols-1 gap-8 px-4 py-6 md:grid-cols-3 md:px-8 lg:px-12">
          <div className="space-y-4 md:col-span-2">
            <div className="hidden flex-wrap items-center gap-2.5 text-sm font-semibold md:flex">
              <span className="text-[#46d369]">{matchPct}% Match</span>
              {releaseDate && (
                <span className="text-zinc-300">{formatYear(releaseDate)}</span>
              )}
              <span className="border border-zinc-600 px-1.5 text-xs text-zinc-300">
                {maturity}
              </span>
              {mediaType === "tv" && seasons.length > 0 ? (
                <span className="text-zinc-300">
                  {seasons.length} {seasons.length === 1 ? "Season" : "Seasons"}
                </span>
              ) : (
                runtime && (
                  <span className="text-zinc-300">{formatRuntime(runtime)}</span>
                )
              )}
              <span className="rounded-[2px] border border-zinc-500 px-1 text-[10px] text-zinc-300">
                {quality}
              </span>
            </div>

            {detail.overview && (
              <p className="text-sm leading-relaxed text-zinc-200 sm:text-base">
                {detail.overview}
              </p>
            )}
          </div>

          <div className="space-y-2.5 text-xs leading-relaxed text-zinc-400 md:col-span-1 sm:text-sm">
            {cast.length > 0 && (
              <p>
                <span className="text-[#777]">Cast: </span>
                <span className="text-zinc-200">
                  {cast.map((c) => c.name).join(", ")}
                </span>
              </p>
            )}
            {detail.genres && detail.genres.length > 0 && (
              <p>
                <span className="text-[#777]">Genres: </span>
                <span className="text-zinc-200">
                  {detail.genres.map((g) => g.name).join(", ")}
                </span>
              </p>
            )}
            {detail.tagline && (
              <p>
                <span className="text-[#777]">Tagline: </span>
                <span className="text-zinc-200">{detail.tagline}</span>
              </p>
            )}
          </div>
        </div>

        {/* ── Mobile Tabs (Episodes / More Like This) ── */}
        {mediaType === "tv" && seasons.length > 0 && (
          <div className="flex border-t border-white/10 px-4 md:hidden">
            <button
              type="button"
              onClick={() => setMobileTab("episodes")}
              className={cn(
                "border-t-2 px-4 py-3 text-xs font-bold tracking-wider uppercase",
                mobileTab === "episodes"
                  ? "border-[#e50914] text-white"
                  : "border-transparent text-zinc-400"
              )}
            >
              Episodes
            </button>
            <button
              type="button"
              onClick={() => setMobileTab("similar")}
              className={cn(
                "border-t-2 px-4 py-3 text-xs font-bold tracking-wider uppercase",
                mobileTab === "similar"
                  ? "border-[#e50914] text-white"
                  : "border-transparent text-zinc-400"
              )}
            >
              More Like This
            </button>
          </div>
        )}

        {/* ── Episodes List (TV) ── */}
        {mediaType === "tv" && seasons.length > 0 && (
          <section
            className={cn(
              "px-4 pb-8 md:px-8 lg:px-12",
              mobileTab !== "episodes" && "hidden md:block"
            )}
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold text-white">Episodes</h2>
              <select
                value={selectedSeason}
                onChange={(e) => setSelectedSeason(Number(e.target.value))}
                className="rounded-[4px] border border-white/25 bg-[#242424] px-3 py-1.5 text-sm font-medium text-white outline-none"
              >
                {seasons.map((s) => (
                  <option key={s.id} value={s.season_number}>
                    Season {s.season_number}
                  </option>
                ))}
              </select>
            </div>

            {seasonQuery.isLoading ? (
              <div className="space-y-3">
                {Array.from({ length: 4 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="h-24 animate-pulse rounded-[4px] bg-[#232323]"
                  />
                ))}
              </div>
            ) : (
              <div className="divide-y divide-white/10">
                {(seasonQuery.data?.episodes ?? []).map((ep) => {
                  const still = getTmdbImageUrl(ep.still_path, "w300")
                  return (
                    <Link
                      key={ep.id}
                      to="/watch/$mediaType/$id"
                      params={{ mediaType: "tv", id: String(detail.id) }}
                      search={{ s: selectedSeason, e: ep.episode_number }}
                      className="group flex items-center gap-4 py-4 transition hover:bg-[#232323]/60 sm:px-3"
                    >
                      <span className="hidden w-6 text-center text-lg font-medium text-zinc-400 sm:block">
                        {ep.episode_number}
                      </span>

                      <div className="relative aspect-video w-32 shrink-0 overflow-hidden rounded-[4px] bg-[#232323] sm:w-36">
                        {still && (
                          <img
                            src={still}
                            alt={ep.name}
                            className="h-full w-full object-cover"
                          />
                        )}
                        <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 transition group-hover:opacity-100">
                          <Icon
                            name="play_circle"
                            size={34}
                            className="text-white"
                          />
                        </div>
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className="truncate text-sm font-bold text-white">
                            {ep.episode_number}. {ep.name}
                          </p>
                          {ep.runtime && (
                            <span className="shrink-0 text-xs text-zinc-400">
                              {ep.runtime}m
                            </span>
                          )}
                        </div>
                        {ep.overview && (
                          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-zinc-400">
                            {ep.overview}
                          </p>
                        )}
                      </div>
                    </Link>
                  )
                })}
              </div>
            )}
          </section>
        )}

        {/* ── More Like This ── */}
        {recs.length > 0 && (
          <section
            className={cn(
              "px-4 pb-10 md:px-8 lg:px-12",
              mediaType === "tv" &&
                seasons.length > 0 &&
                mobileTab !== "similar" &&
                "hidden md:block"
            )}
          >
            <h2 className="mb-4 text-lg font-bold text-white">More Like This</h2>

            {/* Mobile 3-col portrait grid */}
            <div className="grid grid-cols-3 gap-2 md:hidden">
              {recs.slice(0, 9).map((item) => (
                <MediaCard
                  key={item.id}
                  media={normalizeMediaItem(item, mediaType)}
                  variant="portrait"
                />
              ))}
            </div>

            {/* Desktop 3-col 16:9 Netflix cards */}
            <div className="hidden grid-cols-3 gap-3 md:grid">
              {recs.slice(0, 9).map((item) => {
                const rec = normalizeMediaItem(item, mediaType)
                const thumb = getTmdbImageUrl(
                  rec.backdropPath || rec.posterPath,
                  "w780"
                )
                return (
                  <Link
                    key={rec.id}
                    to="/movie/$movieId"
                    params={{ movieId: String(rec.id) }}
                    search={{ type: rec.mediaType }}
                    className="group overflow-hidden rounded-[4px] bg-[#2a2a2a] transition hover:ring-1 hover:ring-white/30"
                  >
                    <div className="relative aspect-video w-full bg-[#232323]">
                      {thumb && (
                        <img
                          src={thumb}
                          alt={rec.title}
                          className="h-full w-full object-cover"
                        />
                      )}
                      <div className="absolute inset-0 flex items-center justify-center bg-black/35 opacity-0 transition group-hover:opacity-100">
                        <Icon
                          name="play_circle"
                          size={42}
                          className="text-white"
                        />
                      </div>
                    </div>
                    <div className="p-3">
                      <p className="truncate text-sm font-semibold text-white">
                        {rec.title}
                      </p>
                      <p className="mt-1 line-clamp-2 text-xs text-zinc-400">
                        {rec.overview || (rec.year ? `Released ${rec.year}` : "")}
                      </p>
                    </div>
                  </Link>
                )
              })}
            </div>
          </section>
        )}
      </div>
    </div>
  )
}
