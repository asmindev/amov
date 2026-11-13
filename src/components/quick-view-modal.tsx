import { useState } from "react"
import { Link } from "@tanstack/react-router"
import { useQuery } from "@tanstack/react-query"
import { Dialog, DialogContent } from "@/components/ui/dialog"
import { Skeleton } from "@/components/ui/skeleton"
import { getMediaDetail, getTvSeasonDetail } from "@/api/movies.api"
import { queryKeys } from "@/lib/query-keys"
import { getImageUrl } from "@/helpers/image-url"
import { getMovieQuality } from "@/helpers/movie-quality"
import { useInWatchlist } from "@/hooks/use-watchlist"
import { useWatchlistStore } from "@/stores/watchlist-store"
import type { Movie } from "@/types/movie.types"

interface QuickViewModalProps {
  movie: Movie | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function QuickViewModal({
  movie,
  open,
  onOpenChange,
}: QuickViewModalProps) {
  const mediaType = movie?.mediaType === "tv" ? "tv" : "movie"
  const mediaId = movie ? String(movie.id) : ""
  const [selectedSeason, setSelectedSeason] = useState(1)

  const detailQuery = useQuery({
    queryKey: queryKeys.media.detail(mediaType, mediaId),
    queryFn: () => getMediaDetail(mediaType, mediaId),
    enabled: open && Boolean(movie),
  })

  const detail = detailQuery.data
  const seasons = (detail?.seasons ?? []).filter((s) => s.seasonNumber > 0)
  const activeSeason =
    seasons.find((s) => s.seasonNumber === selectedSeason)?.seasonNumber ??
    seasons[0]?.seasonNumber ??
    1

  const seasonQuery = useQuery({
    queryKey: queryKeys.media.season(mediaId, activeSeason),
    queryFn: () => getTvSeasonDetail(mediaId, activeSeason),
    enabled: open && Boolean(movie) && mediaType === "tv" && seasons.length > 0,
  })

  const inList = useInWatchlist(mediaType, movie?.id ?? 0)
  const toggleWatchlist = useWatchlistStore((s) => s.toggle)

  if (!movie) return null

  const title = detail?.title || movie.title
  const backdrop = detail?.backdropPath || movie.backdropPath || movie.posterPath
  const overview = detail?.overview || movie.overview
  const releaseDate = detail?.releaseDate || movie.releaseDate
  const voteAverage = detail?.voteAverage ?? movie.voteAverage
  const popularity = detail?.popularity ?? movie.popularity
  const year = releaseDate ? releaseDate.split("-")[0] : ""
  const quality = getMovieQuality(popularity, releaseDate)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-3xl overflow-y-auto border-white/10 bg-[#181818] p-0 text-white sm:max-w-3xl">
        {/* Hero Backdrop */}
        <div className="relative aspect-video w-full overflow-hidden bg-black">
          <img
            src={getImageUrl(backdrop, "original")}
            alt={title}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-linear-to-t from-[#181818] via-[#181818]/30 to-transparent" />

          <div className="absolute inset-x-0 bottom-0 flex flex-col gap-3 p-5 md:p-8">
            {detail?.logoPath ? (
              <img
                src={getImageUrl(detail.logoPath, "w500")}
                alt={title}
                className="max-h-16 w-auto max-w-[65%] self-start object-contain drop-shadow-xl"
              />
            ) : (
              <h2 className="font-heading text-2xl font-black tracking-tight text-white drop-shadow-xl md:text-4xl">
                {title}
              </h2>
            )}

            <div className="flex flex-wrap items-center gap-2.5">
              <Link
                to="/$type/$id/netflix"
                params={{ type: mediaType, id: mediaId }}
                search={
                  mediaType === "tv"
                    ? { season: activeSeason, episode: 1 }
                    : {}
                }
                onClick={() => onOpenChange(false)}
                className="inline-flex items-center gap-2 rounded bg-white px-5 py-2 text-sm font-bold text-black transition hover:bg-white/85 active:scale-95"
              >
                <span className="material-symbols-outlined fill !text-[20px]">
                  play_arrow
                </span>
                Play
              </Link>

              <button
                type="button"
                onClick={() => toggleWatchlist(mediaType, movie.id)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/40 bg-black/50 text-white transition hover:border-white hover:bg-black/80"
                aria-label={inList ? "Remove from My List" : "Add to My List"}
                title={inList ? "Remove from My List" : "Add to My List"}
              >
                <span className="material-symbols-outlined !text-[20px]">
                  {inList ? "check" : "add"}
                </span>
              </button>

              <Link
                to="/$type/$id"
                params={{ type: mediaType, id: mediaId }}
                onClick={() => onOpenChange(false)}
                className="inline-flex items-center gap-1.5 rounded border border-white/25 bg-white/10 px-4 py-2 text-xs font-semibold text-white backdrop-blur-sm transition hover:bg-white/20"
              >
                Full Details
                <span className="material-symbols-outlined !text-[16px]">
                  arrow_forward
                </span>
              </Link>
            </div>
          </div>
        </div>

        {/* Metadata & Description */}
        <div className="space-y-6 p-5 md:p-8 md:pt-4">
          {detailQuery.isError && (
            <div className="flex items-center justify-between rounded border border-destructive/40 bg-destructive/10 px-4 py-2.5 text-xs text-red-200">
              <span>Failed to load full details.</span>
              <button
                type="button"
                onClick={() => void detailQuery.refetch()}
                className="font-bold underline hover:text-white"
              >
                Retry
              </button>
            </div>
          )}

          <div className="grid gap-6 md:grid-cols-[1.6fr_1fr]">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2.5 text-xs font-semibold md:text-sm">
                <span className="text-green-400">
                  {Math.round(voteAverage * 10)}% Match
                </span>
                {year && <span className="text-neutral-300">{year}</span>}
                <span className="rounded border border-white/25 px-1.5 py-0.5 text-[10px] font-bold tracking-wider text-neutral-200 uppercase">
                  {quality}
                </span>
                {detail?.runtime ? (
                  <span className="text-neutral-400">
                    {Math.floor(detail.runtime / 60)}h {detail.runtime % 60}m
                  </span>
                ) : mediaType === "tv" && seasons.length > 0 ? (
                  <span className="text-neutral-400">
                    {seasons.length}{" "}
                    {seasons.length === 1 ? "Season" : "Seasons"}
                  </span>
                ) : null}
              </div>

              {detailQuery.isPending && !overview ? (
                <div className="space-y-2">
                  <Skeleton className="h-4 w-full bg-white/10" />
                  <Skeleton className="h-4 w-5/6 bg-white/10" />
                </div>
              ) : (
                <p className="text-sm leading-relaxed text-neutral-200">
                  {overview || "No synopsis available."}
                </p>
              )}
            </div>

            <div className="space-y-2 text-xs text-neutral-400">
              {detail?.genres && detail.genres.length > 0 && (
                <div>
                  <span className="text-neutral-500">Genres: </span>
                  <span className="text-neutral-200">
                    {detail.genres.map((g) => g.name).join(", ")}
                  </span>
                </div>
              )}
              {detail?.cast && detail.cast.length > 0 && (
                <div>
                  <span className="text-neutral-500">Cast: </span>
                  <span className="text-neutral-200">
                    {detail.cast
                      .slice(0, 5)
                      .map((c) => c.name)
                      .join(", ")}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* TV Episodes Section */}
          {mediaType === "tv" && seasons.length > 0 && (
            <div className="space-y-4 border-t border-white/10 pt-5">
              <div className="flex items-center justify-between gap-4">
                <h3 className="font-heading text-base font-bold text-white">
                  Episodes
                </h3>
                <select
                  value={activeSeason}
                  onChange={(e) => setSelectedSeason(Number(e.target.value))}
                  className="rounded border border-white/20 bg-[#242424] px-3 py-1.5 text-xs font-semibold text-white outline-none focus:border-white/50"
                >
                  {seasons.map((s) => (
                    <option key={s.seasonNumber} value={s.seasonNumber}>
                      {s.name || `Season ${s.seasonNumber}`}
                    </option>
                  ))}
                </select>
              </div>

              {seasonQuery.isPending ? (
                <div className="space-y-2.5">
                  {Array.from({ length: 3 }).map((_, idx) => (
                    <Skeleton
                      key={idx}
                      className="h-20 w-full rounded bg-white/10"
                    />
                  ))}
                </div>
              ) : seasonQuery.isError ? (
                <p className="text-xs text-destructive">
                  Failed to load episodes.
                </p>
              ) : (
                <div className="divide-y divide-white/10">
                  {(seasonQuery.data?.episodes ?? []).slice(0, 12).map((ep) => (
                    <Link
                      key={ep.id}
                      to="/$type/$id/netflix"
                      params={{ type: "tv", id: mediaId }}
                      search={{
                        season: activeSeason,
                        episode: ep.episode_number,
                      }}
                      onClick={() => onOpenChange(false)}
                      className="group flex items-center gap-4 rounded px-2 py-3 transition hover:bg-white/5"
                    >
                      <span className="w-6 shrink-0 text-center text-sm font-bold text-neutral-400">
                        {ep.episode_number}
                      </span>
                      <div className="relative aspect-video w-28 shrink-0 overflow-hidden rounded bg-neutral-900">
                        {ep.still_path ? (
                          <img
                            src={getImageUrl(ep.still_path, "w342")}
                            alt={ep.name}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-neutral-600">
                            <span className="material-symbols-outlined">
                              movie
                            </span>
                          </div>
                        )}
                        <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 transition group-hover:opacity-100">
                          <span className="material-symbols-outlined fill text-white">
                            play_arrow
                          </span>
                        </div>
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className="truncate text-sm font-semibold text-white">
                            {ep.name}
                          </p>
                          {ep.runtime && (
                            <span className="shrink-0 text-xs text-neutral-400">
                              {ep.runtime}m
                            </span>
                          )}
                        </div>
                        {ep.overview && (
                          <p className="mt-1 line-clamp-2 text-xs text-neutral-400">
                            {ep.overview}
                          </p>
                        )}
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
