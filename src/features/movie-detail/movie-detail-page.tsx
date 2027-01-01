import { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { Link } from "@tanstack/react-router"
import { cn, formatRating, formatRuntime, formatYear } from "@/core/utils"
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
      <div className="flex min-h-[80vh] items-center justify-center bg-[#141414]">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-white/20 border-t-[#e50914]" />
      </div>
    )
  }

  if (!detail) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center gap-3 bg-[#141414] text-center">
        <Icon name="movie_off" size={44} className="text-zinc-500" />
        <p className="text-base text-zinc-300">Title not found.</p>
        <Link
          to="/"
          className="text-sm font-medium text-[#e50914] hover:underline"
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

  return (
    <div className="min-h-screen bg-[#141414] pb-24 text-white">
      {/* ── DESKTOP CINEMATIC FULL-BLEED HERO ── */}
      <section className="relative hidden min-h-[72vh] w-full overflow-hidden md:block lg:min-h-[80vh]">
        {backdropUrl && (
          <img
            src={backdropUrl}
            alt={title}
            className="absolute inset-0 h-full w-full object-cover object-center"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-r from-[#141414] via-[#141414]/65 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#141414] via-[#141414]/20 to-black/35" />

        <div className="relative z-10 flex min-h-[72vh] flex-col justify-end px-6 pb-14 lg:min-h-[80vh] lg:px-[4%] lg:pb-16">
          <div className="max-w-[660px] space-y-4">
            <div className="flex items-center gap-2 text-xs font-medium tracking-[0.2em] text-zinc-200 uppercase">
              <span className="inline-flex h-5 w-5 items-center justify-center rounded-[2px] bg-[#e50914] text-[11px] font-black text-white">
                A
              </span>
              <span>{mediaType === "tv" ? "Series" : "Film"}</span>
            </div>

            <h1 className="text-4xl leading-[1.1] font-bold tracking-[0.005em] text-white drop-shadow-lg lg:text-6xl">
              {title}
            </h1>

            <div className="flex flex-wrap items-center gap-2.5 text-sm font-medium tracking-[0.01em]">
              <span className="text-[#46d369]">{matchPct}% Match</span>
              {releaseDate && (
                <span className="text-zinc-200">{formatYear(releaseDate)}</span>
              )}
              <span className="border border-white/40 px-1.5 py-px text-xs tracking-[0.03em] text-zinc-200">
                {maturity}
              </span>
              {mediaType === "tv" && seasons.length > 0 ? (
                <span className="text-zinc-200">
                  {seasons.length} {seasons.length === 1 ? "Season" : "Seasons"}
                </span>
              ) : (
                runtime && (
                  <span className="text-zinc-200">{formatRuntime(runtime)}</span>
                )
              )}
              <span className="rounded-[2px] border border-white/40 px-1.5 py-px text-xs tracking-[0.03em] text-zinc-200">
                {quality}
              </span>
              {detail.vote_average > 0 && (
                <span className="text-zinc-200">
                  ★ {formatRating(detail.vote_average)}
                </span>
              )}
            </div>

            {detail.overview && (
              <p className="line-clamp-3 max-w-xl text-sm leading-7 tracking-[0.01em] text-zinc-100/95 drop-shadow lg:text-base">
                {detail.overview}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                to="/watch/$mediaType/$id"
                params={{ mediaType, id: String(detail.id) }}
                search={mediaType === "tv" ? { s: selectedSeason, e: 1 } : {}}
                className="inline-flex h-11 items-center gap-2 rounded-[4px] bg-white px-7 text-base font-bold text-black transition hover:bg-white/85"
              >
                <Icon name="play_arrow" filled size={26} />
                Play
              </Link>

              {trailer && (
                <button
                  type="button"
                  onClick={() => setTrailerOpen(true)}
                  className="inline-flex h-11 items-center gap-2 rounded-[4px] bg-[#6d6d6e]/70 px-6 text-base font-medium text-white backdrop-blur-sm transition hover:bg-[#6d6d6e]/50"
                >
                  <Icon name="smart_display" size={22} />
                  Trailer
                </button>
              )}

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
                className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-zinc-400 bg-black/45 text-white transition hover:border-white"
              >
                <Icon name={isSaved ? "check" : "add"} size={22} />
              </button>

              <button
                type="button"
                aria-label="Like"
                onClick={() => setLiked((prev) => !prev)}
                className={cn(
                  "flex h-11 w-11 items-center justify-center rounded-full border-2 transition",
                  liked
                    ? "border-white bg-white/20 text-white"
                    : "border-zinc-400 bg-black/45 text-white hover:border-white"
                )}
              >
                <Icon name="thumb_up" filled={liked} size={19} />
              </button>
            </div>
          </div>
        </div>

        {/* Iconic Netflix Right-Edge Maturity Rating Pill */}
        <div className="absolute right-0 bottom-16 z-10 border-l-3 border-white/80 bg-[#333333]/65 py-1.5 pr-8 pl-3 text-sm font-medium text-white backdrop-blur-sm">
          {maturity}
        </div>
      </section>

      {/* ── MOBILE HERO ── */}
      <section className="md:hidden">
        <div className="relative aspect-[3/4] w-full bg-black">
          {posterUrl && (
            <img
              src={posterUrl}
              alt={title}
              className="h-full w-full object-cover"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#141414] via-[#141414]/35 to-black/30" />
          <div className="absolute inset-x-0 bottom-0 space-y-2.5 px-4 pb-4">
            <div className="flex items-center gap-1.5 text-[11px] font-medium tracking-[0.18em] text-zinc-200 uppercase">
              <span className="inline-flex h-4 w-4 items-center justify-center rounded-[2px] bg-[#e50914] text-[10px] font-black text-white">
                A
              </span>
              <span>{mediaType === "tv" ? "Series" : "Film"}</span>
            </div>
            <h1 className="text-2xl leading-tight font-bold tracking-[0.005em] text-white">
              {title}
            </h1>
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium">
              <span className="text-[#46d369]">{matchPct}% Match</span>
              {releaseDate && (
                <span className="text-zinc-300">{formatYear(releaseDate)}</span>
              )}
              <span className="border border-zinc-600 px-1.5 py-px text-[10px] text-zinc-200">
                {maturity}
              </span>
              {runtime && (
                <span className="text-zinc-300">{formatRuntime(runtime)}</span>
              )}
              <span className="rounded-[2px] border border-zinc-500 px-1.5 py-px text-[10px] text-zinc-200">
                {quality}
              </span>
            </div>
          </div>
        </div>

        <div className="space-y-2.5 px-4 pt-2 pb-5">
          <Link
            to="/watch/$mediaType/$id"
            params={{ mediaType, id: String(detail.id) }}
            search={mediaType === "tv" ? { s: selectedSeason, e: 1 } : {}}
            className="flex h-11 w-full items-center justify-center gap-2 rounded-[4px] bg-white text-sm font-bold text-black"
          >
            <Icon name="play_arrow" filled size={24} />
            Play
          </Link>

          <div className="grid grid-cols-2 gap-2.5">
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
              className="flex h-10 items-center justify-center gap-1.5 rounded-[4px] bg-[#2a2a2a] text-sm font-medium text-white"
            >
              <Icon name={isSaved ? "check" : "add"} size={20} />
              {isSaved ? "In My List" : "My List"}
            </button>

            {trailer ? (
              <button
                type="button"
                onClick={() => setTrailerOpen(true)}
                className="flex h-10 items-center justify-center gap-1.5 rounded-[4px] bg-[#2a2a2a] text-sm font-medium text-white"
              >
                <Icon name="smart_display" size={20} />
                Trailer
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setLiked((prev) => !prev)}
                className="flex h-10 items-center justify-center gap-1.5 rounded-[4px] bg-[#2a2a2a] text-sm font-medium text-white"
              >
                <Icon name="thumb_up" filled={liked} size={18} />
                {liked ? "Liked" : "Rate"}
              </button>
            )}
          </div>
        </div>
      </section>

      {/* ── MAIN CONTENT ── */}
      <div className="mx-auto space-y-12 px-4 pt-2 sm:px-6 lg:px-[4%]">
        {/* 2-Column Synopsis & Metadata */}
        <section className="grid grid-cols-1 gap-8 border-b border-white/10 pb-10 md:grid-cols-3">
          <div className="space-y-3 md:col-span-2">
            {detail.tagline && (
              <p className="text-sm font-medium tracking-[0.02em] text-zinc-400 italic">
                “{detail.tagline}”
              </p>
            )}
            {detail.overview && (
              <p className="text-sm leading-7 tracking-[0.01em] text-zinc-200 sm:text-base">
                {detail.overview}
              </p>
            )}
          </div>

          <div className="space-y-3 text-sm leading-relaxed text-zinc-400">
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
            {detail.genres && detail.genres.length > 0 && (
              <p>
                <span className="text-zinc-500">Genres: </span>
                <span className="text-zinc-200">
                  {detail.genres.map((g) => g.name).join(", ")}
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
        {mediaType === "tv" && seasons.length > 0 && (
          <div className="flex border-b border-white/10 md:hidden">
            <button
              type="button"
              onClick={() => setMobileTab("episodes")}
              className={cn(
                "border-b-2 px-4 py-3 text-xs font-bold tracking-[0.08em] uppercase",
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
                "border-b-2 px-4 py-3 text-xs font-bold tracking-[0.08em] uppercase",
                mobileTab === "similar"
                  ? "border-[#e50914] text-white"
                  : "border-transparent text-zinc-400"
              )}
            >
              More Like This
            </button>
          </div>
        )}

        {/* Episodes List (TV) */}
        {mediaType === "tv" && seasons.length > 0 && (
          <section
            className={cn(mobileTab !== "episodes" && "hidden md:block")}
          >
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-xl font-medium tracking-[0.015em] text-white">
                Episodes
              </h2>
              <select
                value={selectedSeason}
                onChange={(e) => setSelectedSeason(Number(e.target.value))}
                className="rounded-[4px] border border-white/25 bg-[#242424] px-3.5 py-2 text-sm font-medium text-white outline-none transition hover:border-white/50"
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
                      className="group flex items-center gap-4 rounded-[4px] py-4 transition hover:bg-[#232323]/70 sm:px-4"
                    >
                      <span className="hidden w-7 text-center text-lg font-medium text-zinc-400 sm:block">
                        {ep.episode_number}
                      </span>

                      <div className="relative aspect-video w-32 shrink-0 overflow-hidden rounded-[4px] bg-[#232323] sm:w-40">
                        {still && (
                          <img
                            src={still}
                            alt={ep.name}
                            loading="lazy"
                            className="h-full w-full object-cover"
                          />
                        )}
                        <div className="absolute inset-0 flex items-center justify-center bg-black/45 opacity-0 transition group-hover:opacity-100">
                          <Icon
                            name="play_circle"
                            size={36}
                            className="text-white"
                          />
                        </div>
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-3">
                          <p className="truncate text-sm font-medium tracking-[0.01em] text-white sm:text-base">
                            {ep.episode_number}. {ep.name}
                          </p>
                          {ep.runtime && (
                            <span className="shrink-0 text-xs text-zinc-400 sm:text-sm">
                              {ep.runtime}m
                            </span>
                          )}
                        </div>
                        {ep.overview && (
                          <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-zinc-400 sm:text-sm">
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

        {/* Cast Strip */}
        {cast.length > 0 && (
          <section>
            <h2 className="mb-4 text-xl font-medium tracking-[0.015em] text-white">
              Cast
            </h2>
            <div className="no-scrollbar flex gap-3.5 overflow-x-auto pb-2">
              {cast.map((member) => {
                const avatar = getTmdbImageUrl(member.profile_path, "w185")
                return (
                  <div
                    key={member.id}
                    className="flex w-28 shrink-0 flex-col items-center rounded-[6px] bg-[#1a1a1a] p-3 text-center ring-1 ring-white/[0.06] sm:w-32"
                  >
                    <div className="h-16 w-16 overflow-hidden rounded-full bg-[#262626] sm:h-20 sm:w-20">
                      {avatar ? (
                        <img
                          src={avatar}
                          alt={member.name}
                          loading="lazy"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-zinc-500">
                          <Icon name="person" size={28} />
                        </div>
                      )}
                    </div>
                    <p className="mt-2.5 line-clamp-1 w-full text-xs font-medium text-white sm:text-sm">
                      {member.name}
                    </p>
                    {member.character && (
                      <p className="mt-0.5 line-clamp-1 w-full text-[11px] text-zinc-400">
                        {member.character}
                      </p>
                    )}
                  </div>
                )
              })}
            </div>
          </section>
        )}

        {/* More Like This */}
        {recs.length > 0 && (
          <section
            className={cn(
              mediaType === "tv" &&
                seasons.length > 0 &&
                mobileTab !== "similar" &&
                "hidden md:block"
            )}
          >
            <h2 className="mb-5 text-xl font-medium tracking-[0.015em] text-white">
              More Like This
            </h2>

            {/* Mobile 3-col portrait grid */}
            <div className="grid grid-cols-3 gap-2.5 md:hidden">
              {recs.map((item) => (
                <MediaCard
                  key={item.id}
                  media={normalizeMediaItem(item, mediaType)}
                  variant="portrait"
                />
              ))}
            </div>

            {/* Desktop 3-col Netflix cards */}
            <div className="hidden grid-cols-3 gap-4 md:grid">
              {recs.map((item) => {
                const rec = normalizeMediaItem(item, mediaType)
                const thumb = getTmdbImageUrl(
                  rec.backdropPath || rec.posterPath,
                  "w780"
                )
                const recMatch =
                  rec.rating > 0
                    ? Math.min(99, Math.round(rec.rating * 10 + 14))
                    : 92
                const recSaved = isInWatchlist(rec.mediaType, rec.id)
                return (
                  <Link
                    key={rec.id}
                    to="/movie/$movieId"
                    params={{ movieId: String(rec.id) }}
                    search={{ type: rec.mediaType }}
                    className="group flex flex-col overflow-hidden rounded-[6px] bg-[#232323] transition hover:bg-[#2a2a2a]"
                  >
                    <div className="relative aspect-video w-full bg-[#1a1a1a]">
                      {thumb && (
                        <img
                          src={thumb}
                          alt={rec.title}
                          loading="lazy"
                          className="h-full w-full object-cover"
                        />
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-[#232323]/80 via-transparent to-black/25" />
                      {rec.year && (
                        <span className="absolute top-2.5 right-2.5 rounded-[2px] bg-black/65 px-2 py-0.5 text-[11px] font-medium text-zinc-200 backdrop-blur-sm">
                          {rec.year}
                        </span>
                      )}
                      <div className="absolute inset-0 flex items-center justify-center bg-black/35 opacity-0 transition group-hover:opacity-100">
                        <Icon
                          name="play_circle"
                          size={46}
                          className="text-white drop-shadow"
                        />
                      </div>
                    </div>

                    <div className="flex flex-1 flex-col p-4">
                      <div className="mb-2.5 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 text-xs font-medium">
                          <span className="text-[#46d369]">
                            {recMatch}% Match
                          </span>
                          <span className="border border-white/35 px-1.5 py-px text-[10px] text-zinc-300">
                            {getMaturityLabel(false)}
                          </span>
                          {rec.year && (
                            <span className="text-zinc-400">{rec.year}</span>
                          )}
                        </div>

                        <button
                          type="button"
                          aria-label={
                            recSaved ? "Remove from My List" : "Add to My List"
                          }
                          onClick={(e) => {
                            e.preventDefault()
                            e.stopPropagation()
                            toggleWatchlist({
                              id: String(rec.id),
                              type: rec.mediaType,
                              title: rec.title,
                              posterPath: rec.posterPath,
                            })
                          }}
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-zinc-400 bg-black/35 text-white transition hover:border-white"
                        >
                          <Icon name={recSaved ? "check" : "add"} size={17} />
                        </button>
                      </div>

                      <p className="truncate text-base font-medium tracking-[0.01em] text-white">
                        {rec.title}
                      </p>
                      <p className="mt-1.5 line-clamp-3 text-xs leading-relaxed text-zinc-400 sm:text-sm">
                        {rec.overview || "No overview available."}
                      </p>
                    </div>
                  </Link>
                )
              })}
            </div>
          </section>
        )}

        {/* About [Title] Footer */}
        <section className="border-t border-white/10 pt-8 pb-4">
          <h2 className="mb-4 text-xl font-medium tracking-[0.015em] text-white">
            About <span className="font-bold">{title}</span>
          </h2>
          <div className="space-y-2 text-sm leading-relaxed text-zinc-400">
            {cast.length > 0 && (
              <p>
                <span className="text-zinc-500">Cast: </span>
                <span className="text-zinc-200">
                  {cast.map((c) => c.name).join(", ")}
                </span>
              </p>
            )}
            {detail.genres && detail.genres.length > 0 && (
              <p>
                <span className="text-zinc-500">Genres: </span>
                <span className="text-zinc-200">
                  {detail.genres.map((g) => g.name).join(", ")}
                </span>
              </p>
            )}
            <p>
              <span className="text-zinc-500">Maturity Rating: </span>
              <span className="mr-2 border border-white/35 px-1.5 py-px text-xs text-zinc-200">
                {maturity}
              </span>
              <span className="text-zinc-300">
                Recommended for ages {maturity}
              </span>
            </p>
          </div>
        </section>
      </div>

      {/* ── TRAILER MODAL ── */}
      {trailerOpen && trailer && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setTrailerOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-4xl overflow-hidden rounded-[6px] bg-black shadow-2xl ring-1 ring-white/15"
          >
            <button
              type="button"
              aria-label="Close trailer"
              onClick={() => setTrailerOpen(false)}
              className="absolute top-3 right-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-black/75 text-white transition hover:bg-black"
            >
              <Icon name="close" size={20} />
            </button>
            <div className="aspect-video w-full">
              <iframe
                src={`https://www.youtube.com/embed/${trailer.key}?autoplay=1&rel=0`}
                title={`${title} Trailer`}
                allow="autoplay; encrypted-media; picture-in-picture"
                allowFullScreen
                className="h-full w-full"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
