import { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { Link } from "@tanstack/react-router"
import { cn, formatRating, formatRuntime, formatYear } from "@/core/utils"
import { Icon } from "@/design-system/components/icon"
import { MediaCard } from "@/design-system/components/media-card"
import { MediaCarousel } from "@/design-system/components/media-carousel"
import { getQualityLabel } from "@/domain/helpers/media-badges"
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

  const seasonQuery = useQuery({
    ...tmdbQueries.season(mediaId, selectedSeason),
    enabled: mediaType === "tv" && seasons.length > 0,
  })

  const toggleWatchlist = useLibraryStore((s) => s.toggleWatchlist)
  const isSaved = useLibraryStore((s) => s.isInWatchlist(mediaType, mediaId))

  if (isLoading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <div className="h-9 w-9 animate-spin rounded-full border-2 border-white/20 border-t-[#e50914]" />
      </div>
    )
  }

  if (!detail) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 text-center">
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
  const backdropUrl = getTmdbImageUrl(detail.backdrop_path, "original")
  const posterUrl = getTmdbImageUrl(detail.poster_path, "w500")
  const runtime =
    detail.runtime ?? detail.episode_run_time?.[0] ?? null
  const cast = detail.credits?.cast?.slice(0, 12) ?? []
  const recs = (
    detail.recommendations?.results?.length
      ? detail.recommendations.results
      : detail.similar?.results ?? []
  ).slice(0, 14)

  return (
    <div className="min-h-screen pb-16">
      {/* ── Hero Backdrop ── */}
      <section className="relative min-h-[540px] w-full overflow-hidden bg-black pt-20 pb-12">
        {backdropUrl && (
          <img
            src={backdropUrl}
            alt={title}
            className="absolute inset-0 h-full w-full object-cover opacity-45"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[var(--ds-canvas)] via-[var(--ds-canvas)]/75 to-black/60" />
        <div className="absolute inset-0 bg-gradient-to-r from-[var(--ds-canvas)] via-[var(--ds-canvas)]/70 to-transparent" />

        <div className="relative mx-auto flex max-w-[1400px] flex-col gap-8 px-4 pt-6 sm:px-6 md:flex-row md:items-end lg:px-10">
          {posterUrl && (
            <img
              src={posterUrl}
              alt={title}
              className="hidden w-52 shrink-0 rounded-xl object-cover shadow-2xl ring-1 ring-white/15 md:block lg:w-60"
            />
          )}

          <div className="max-w-3xl space-y-4">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
              <span className="rounded-md bg-[#e50914] px-2 py-0.5 text-[11px] font-bold uppercase text-white">
                {mediaType === "tv" ? "Series" : "Movie"}
              </span>
              <span className="rounded-md bg-white/10 px-2 py-0.5 text-zinc-200">
                {getQualityLabel(detail.popularity, releaseDate)}
              </span>
              {releaseDate && (
                <span className="text-zinc-300">{formatYear(releaseDate)}</span>
              )}
              {runtime && (
                <span className="text-zinc-300">{formatRuntime(runtime)}</span>
              )}
              {detail.vote_average > 0 && (
                <span className="inline-flex items-center gap-1 text-amber-400">
                  <Icon name="star" filled size={14} />
                  {formatRating(detail.vote_average)}
                </span>
              )}
            </div>

            <h1 className="font-heading text-3xl font-black tracking-tight text-white sm:text-5xl">
              {title}
            </h1>

            {detail.tagline && (
              <p className="text-sm italic text-zinc-400">{detail.tagline}</p>
            )}

            {detail.genres && detail.genres.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {detail.genres.map((g) => (
                  <Link
                    key={g.id}
                    to="/discover"
                    search={{ genres: [g.id], type: mediaType }}
                    className="rounded-full border border-white/10 bg-white/[0.06] px-3 py-1 text-xs font-medium text-zinc-200 transition hover:border-white/30 hover:bg-white/10"
                  >
                    {g.name}
                  </Link>
                ))}
              </div>
            )}

            {detail.overview && (
              <p className="text-sm leading-relaxed text-zinc-300 sm:text-base">
                {detail.overview}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                to="/watch/$mediaType/$id"
                params={{ mediaType, id: String(detail.id) }}
                search={mediaType === "tv" ? { s: selectedSeason, e: 1 } : {}}
                className="inline-flex items-center gap-2 rounded-lg bg-white px-6 py-3 text-sm font-bold text-black shadow-lg transition hover:bg-zinc-200"
              >
                <Icon name="play_arrow" filled size={22} />
                {mediaType === "tv" ? "Watch S1 E1" : "Play Movie"}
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
                className={cn(
                  "inline-flex items-center gap-2 rounded-lg px-5 py-3 text-sm font-semibold ring-1 transition",
                  isSaved
                    ? "bg-[#e50914]/15 text-[#e50914] ring-[#e50914]/50"
                    : "bg-white/10 text-white ring-white/20 hover:bg-white/20"
                )}
              >
                <Icon
                  name={isSaved ? "bookmark" : "bookmark_add"}
                  filled={isSaved}
                  size={19}
                />
                {isSaved ? "In My List" : "Add to My List"}
              </button>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1400px] space-y-12 px-4 pt-8 sm:px-6 lg:px-10">
        {/* ── Episodes (TV) ── */}
        {mediaType === "tv" && seasons.length > 0 && (
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-heading text-xl font-bold text-white">
                Episodes
              </h2>
              <div className="flex flex-wrap gap-2">
                {seasons.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setSelectedSeason(s.season_number)}
                    className={cn(
                      "rounded-lg px-3.5 py-1.5 text-xs font-semibold transition",
                      selectedSeason === s.season_number
                        ? "bg-[#e50914] text-white"
                        : "bg-white/[0.06] text-zinc-300 hover:bg-white/15"
                    )}
                  >
                    Season {s.season_number}
                  </button>
                ))}
              </div>
            </div>

            {seasonQuery.isLoading ? (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {Array.from({ length: 6 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="h-28 animate-pulse rounded-xl bg-white/[0.06]"
                  />
                ))}
              </div>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {(seasonQuery.data?.episodes ?? []).map((ep) => {
                  const still = getTmdbImageUrl(ep.still_path, "w300")
                  return (
                    <Link
                      key={ep.id}
                      to="/watch/$mediaType/$id"
                      params={{ mediaType: "tv", id: String(detail.id) }}
                      search={{ s: selectedSeason, e: ep.episode_number }}
                      className="group flex gap-3 overflow-hidden rounded-xl bg-[var(--ds-surface-1)] p-2.5 ring-1 ring-white/[0.07] transition hover:bg-[var(--ds-surface-2)] hover:ring-white/20"
                    >
                      <div className="relative h-20 w-32 shrink-0 overflow-hidden rounded-lg bg-[var(--ds-surface-2)]">
                        {still ? (
                          <img
                            src={still}
                            alt={ep.name}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-zinc-600">
                            <Icon name="tv" size={22} />
                          </div>
                        )}
                        <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 transition group-hover:opacity-100">
                          <Icon name="play_arrow" filled size={24} className="text-white" />
                        </div>
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold text-[#e50914]">
                          Episode {ep.episode_number}
                        </p>
                        <p className="truncate text-sm font-semibold text-white">
                          {ep.name}
                        </p>
                        {ep.overview && (
                          <p className="mt-1 line-clamp-2 text-xs text-zinc-400">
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

        {/* ── Cast ── */}
        {cast.length > 0 && (
          <section className="space-y-4">
            <h2 className="font-heading text-xl font-bold text-white">Cast</h2>
            <div className="no-scrollbar flex gap-3.5 overflow-x-auto pb-2">
              {cast.map((person) => {
                const avatar = getTmdbImageUrl(person.profile_path, "w185")
                return (
                  <div
                    key={person.id}
                    className="w-28 shrink-0 rounded-xl bg-[var(--ds-surface-1)] p-2 text-center ring-1 ring-white/[0.06]"
                  >
                    <div className="mx-auto h-20 w-20 overflow-hidden rounded-full bg-[var(--ds-surface-2)]">
                      {avatar ? (
                        <img
                          src={avatar}
                          alt={person.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-zinc-600">
                          <Icon name="person" size={28} />
                        </div>
                      )}
                    </div>
                    <p className="mt-2 truncate text-xs font-semibold text-white">
                      {person.name}
                    </p>
                    {person.character && (
                      <p className="truncate text-[11px] text-zinc-400">
                        {person.character}
                      </p>
                    )}
                  </div>
                )
              })}
            </div>
          </section>
        )}
      </div>

      {/* ── Recommendations ── */}
      {recs.length > 0 && (
        <div className="mt-12">
          <MediaCarousel title="More Like This">
            {recs.map((item) => (
              <MediaCard
                key={item.id}
                media={normalizeMediaItem(item, mediaType)}
                className="w-[155px] shrink-0 snap-start sm:w-[178px] md:w-[195px]"
              />
            ))}
          </MediaCarousel>
        </div>
      )}
    </div>
  )
}
