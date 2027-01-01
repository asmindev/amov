import { memo } from "react"
import { Link } from "@tanstack/react-router"
import { cn, formatRating } from "@/core/utils"
import { getQualityLabel } from "@/domain/helpers/media-badges"
import { getTmdbImageUrl } from "@/domain/helpers/tmdb-image"
import type { NormalizedMedia } from "@/domain/types/media.types"
import { useLibraryStore } from "@/state/library.store"
import { Icon } from "./icon"

interface MediaCardProps {
  media: NormalizedMedia
  variant?: "poster" | "backdrop"
  progressRatio?: number
  className?: string
  onPlayClick?: (media: NormalizedMedia) => void
}

export const MediaCard = memo(function MediaCard({
  media,
  variant = "poster",
  progressRatio,
  className,
  onPlayClick,
}: MediaCardProps) {
  const isSaved = useLibraryStore((s) =>
    s.isInWatchlist(media.mediaType, media.id)
  )
  const toggleWatchlist = useLibraryStore((s) => s.toggleWatchlist)

  const imageUrl =
    variant === "backdrop"
      ? getTmdbImageUrl(media.backdropPath || media.posterPath, "w780")
      : getTmdbImageUrl(media.posterPath || media.backdropPath, "w500")

  const quality = getQualityLabel(media.popularity, media.releaseDate)
  const rating = formatRating(media.rating)

  return (
    <div
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-xl bg-[var(--ds-surface-1)] ring-1 ring-white/[0.07] transition-all duration-300 hover:-translate-y-1 hover:ring-white/25 hover:shadow-[0_20px_40px_-15px_rgba(0,0,0,0.85)]",
        className
      )}
    >
      <Link
        to="/movie/$movieId"
        params={{ movieId: String(media.id) }}
        search={{ type: media.mediaType }}
        className={cn(
          "relative block w-full overflow-hidden bg-[var(--ds-surface-2)]",
          variant === "backdrop" ? "aspect-video" : "aspect-[2/3]"
        )}
      >
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={media.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-zinc-600">
            <Icon name="movie" size={32} />
          </div>
        )}

        {/* Cinematic hover vignette */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent opacity-60 transition-opacity duration-300 group-hover:opacity-95" />

        {/* Top Badges */}
        <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
          <span className="rounded-md bg-black/70 px-1.5 py-0.5 text-[10px] font-bold tracking-wider text-white/90 uppercase backdrop-blur-md ring-1 ring-white/15">
            {quality}
          </span>
          {media.mediaType === "tv" && (
            <span className="rounded-md bg-[#e50914]/90 px-1.5 py-0.5 text-[10px] font-bold tracking-wider text-white uppercase">
              TV
            </span>
          )}
        </div>

        {/* Hover Quick Play */}
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-0 transition-opacity duration-200 group-hover:opacity-100">
          <button
            type="button"
            aria-label={`Play ${media.title}`}
            onClick={(e) => {
              if (onPlayClick) {
                e.preventDefault()
                e.stopPropagation()
                onPlayClick(media)
              }
            }}
            className="pointer-events-auto flex h-11 w-11 items-center justify-center rounded-full bg-white text-black shadow-xl transition-transform duration-200 hover:scale-110"
          >
            <Icon name="play_arrow" filled size={24} />
          </button>
        </div>

        {/* Progress Bar */}
        {progressRatio !== undefined && progressRatio > 0 && (
          <div className="absolute inset-x-0 bottom-0 h-1 bg-white/20">
            <div
              className="h-full bg-[#e50914]"
              style={{ width: `${Math.min(100, Math.max(2, progressRatio * 100))}%` }}
            />
          </div>
        )}
      </Link>

      {/* Metadata footer */}
      <div className="flex items-start justify-between gap-2 p-3">
        <div className="min-w-0 flex-1">
          <Link
            to="/movie/$movieId"
            params={{ movieId: String(media.id) }}
            search={{ type: media.mediaType }}
            className="block truncate text-sm font-semibold text-white transition-colors hover:text-[#e50914]"
          >
            {media.title}
          </Link>
          <div className="mt-1 flex items-center gap-2 text-xs text-zinc-400">
            {media.year && <span>{media.year}</span>}
            {rating && (
              <span className="inline-flex items-center gap-0.5 text-amber-400">
                <Icon name="star" filled size={13} />
                {rating}
              </span>
            )}
          </div>
        </div>

        <button
          type="button"
          aria-label={isSaved ? "Remove from watchlist" : "Add to watchlist"}
          onClick={() =>
            toggleWatchlist({
              id: String(media.id),
              type: media.mediaType,
              title: media.title,
              posterPath: media.posterPath,
            })
          }
          className={cn(
            "flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-colors",
            isSaved
              ? "border-[#e50914]/60 bg-[#e50914]/15 text-[#e50914]"
              : "border-white/10 bg-white/5 text-zinc-300 hover:border-white/30 hover:text-white"
          )}
        >
          <Icon name={isSaved ? "bookmark" : "bookmark_add"} filled={isSaved} size={17} />
        </button>
      </div>
    </div>
  )
})
