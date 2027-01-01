import { memo, useEffect, useRef, useState } from "react"
import { Link, useNavigate } from "@tanstack/react-router"
import { motion } from "motion/react"
import { TMDB_GENRE_NAMES } from "@/core/constants/media.constants"
import { cn, formatRating } from "@/core/utils"
import { getMaturityLabel, getQualityLabel } from "@/domain/helpers/media-badges"
import { getTmdbImageUrl } from "@/domain/helpers/tmdb-image"
import type { NormalizedMedia } from "@/domain/types/media.types"
import { useLibraryStore } from "@/state/library.store"
import { Icon } from "./icon"

interface MediaCardProps {
  media: NormalizedMedia
  variant?: "landscape" | "portrait" | "continue-watching" | "top10"
  inlineExpand?: boolean
  rank?: number
  recentlyAdded?: boolean
  progressRatio?: number
  episodeLabel?: string
  onRemoveProgress?: () => void
  className?: string
}

export const MediaCard = memo(function MediaCard({
  media,
  variant = "landscape",
  inlineExpand = true,
  rank,
  recentlyAdded = false,
  progressRatio,
  episodeLabel,
  onRemoveProgress,
  className,
}: MediaCardProps) {
  const navigate = useNavigate()
  const [expanded, setExpanded] = useState(false)
  const [liked, setLiked] = useState(false)
  const hoverTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const isSaved = useLibraryStore((s) =>
    s.isInWatchlist(media.mediaType, media.id)
  )
  const toggleWatchlist = useLibraryStore((s) => s.toggleWatchlist)

  useEffect(() => {
    return () => {
      if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current)
    }
  }, [])

  const isPortrait = variant === "portrait"
  const isTop10 = variant === "top10"

  const portraitImageUrl = getTmdbImageUrl(
    media.posterPath || media.backdropPath,
    "w500"
  )
  const landscapeImageUrl = getTmdbImageUrl(
    media.backdropPath || media.posterPath,
    "w780"
  )
  const baseImageUrl = isPortrait
    ? getTmdbImageUrl(media.posterPath || media.backdropPath, "w342")
    : landscapeImageUrl

  const ratingNum = media.rating ?? 0
  const matchPct =
    ratingNum > 0 ? Math.min(99, Math.round(ratingNum * 10 + 14)) : 94
  const quality = getQualityLabel(media.popularity, media.releaseDate)
  const maturity = getMaturityLabel(false)
  const genreLabels = media.genreIds
    .map((id) => TMDB_GENRE_NAMES[id])
    .filter(Boolean)
    .slice(0, 3)

  const handleMouseEnter = () => {
    if (isPortrait) return
    hoverTimerRef.current = setTimeout(() => setExpanded(true), 220)
  }

  const handleMouseLeave = () => {
    if (hoverTimerRef.current) {
      clearTimeout(hoverTimerRef.current)
      hoverTimerRef.current = null
    }
    setExpanded(false)
  }

  const goToDetail = () => {
    void navigate({
      to: "/movie/$movieId",
      params: { movieId: String(media.id) },
      search: { type: media.mediaType },
    })
  }

  const goToWatch = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    void navigate({
      to: "/watch/$mediaType/$id",
      params: { mediaType: media.mediaType, id: String(media.id) },
      search: {},
    })
  }

  if (isPortrait) {
    return (
      <Link
        to="/movie/$movieId"
        params={{ movieId: String(media.id) }}
        search={{ type: media.mediaType }}
        className={cn(
          "group relative block overflow-hidden rounded-[4px] bg-[#181818]",
          className
        )}
      >
        <div className="aspect-[2/3] w-full overflow-hidden">
          {baseImageUrl ? (
            <img
              src={baseImageUrl}
              alt={media.title}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-[#232323] text-zinc-500">
              <Icon name="movie" size={28} />
            </div>
          )}
        </div>
        {recentlyAdded && (
          <span className="absolute inset-x-3 bottom-1.5 rounded-[2px] bg-[#e50914] py-0.5 text-center text-[9px] font-bold tracking-wider text-white uppercase shadow">
            Recently Added
          </span>
        )}
      </Link>
    )
  }

  const renderExpandedOverlay = () => (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.2 }}
      className="absolute inset-0 flex flex-col justify-between bg-gradient-to-t from-black/95 via-black/45 to-black/20 p-3.5"
    >
      <div className="flex items-start justify-between">
        {recentlyAdded ? (
          <span className="rounded-[2px] bg-[#e50914] px-1.5 py-0.5 text-[9px] font-bold tracking-wider text-white uppercase">
            Recently Added
          </span>
        ) : (
          <span />
        )}
        <button
          type="button"
          aria-label={`More info about ${media.title}`}
          onClick={(e) => {
            e.stopPropagation()
            goToDetail()
          }}
          className="flex h-7 w-7 items-center justify-center rounded-full border border-white/50 bg-black/50 text-white transition hover:border-white hover:bg-black/80"
        >
          <Icon name="keyboard_arrow_down" size={18} />
        </button>
      </div>

      <div>
        <div className="mb-2 flex items-center gap-1.5">
          <button
            type="button"
            aria-label={`Play ${media.title}`}
            onClick={goToWatch}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-black transition hover:bg-zinc-200"
          >
            <Icon name="play_arrow" filled size={20} />
          </button>

          <button
            type="button"
            aria-label={isSaved ? "Remove from My List" : "Add to My List"}
            onClick={(e) => {
              e.stopPropagation()
              toggleWatchlist({
                id: String(media.id),
                type: media.mediaType,
                title: media.title,
                posterPath: media.posterPath,
              })
            }}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-zinc-400 bg-black/55 text-white transition hover:border-white"
          >
            <Icon name={isSaved ? "check" : "add"} size={17} />
          </button>

          <button
            type="button"
            aria-label="Like"
            onClick={(e) => {
              e.stopPropagation()
              setLiked((prev) => !prev)
            }}
            className={cn(
              "flex h-8 w-8 items-center justify-center rounded-full border transition",
              liked
                ? "border-white bg-white/20 text-white"
                : "border-zinc-400 bg-black/55 text-white hover:border-white"
            )}
          >
            <Icon name="thumb_up" filled={liked} size={15} />
          </button>

          {onRemoveProgress && (
            <button
              type="button"
              aria-label="Remove from Continue Watching"
              onClick={(e) => {
                e.stopPropagation()
                onRemoveProgress()
              }}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-zinc-400 bg-black/55 text-white transition hover:border-white"
            >
              <Icon name="close" size={16} />
            </button>
          )}
        </div>

        {isTop10 && rank !== undefined && (
          <div className="mb-1 flex items-center gap-1.5">
            <span className="inline-flex items-center rounded-[2px] bg-[#e50914] px-1.5 py-0.5 text-[10px] font-extrabold tracking-wider text-white uppercase shadow">
              TOP 10
            </span>
            <span className="text-xs font-bold text-white drop-shadow">
              #{rank} in Movies Today
            </span>
          </div>
        )}

        <p className="truncate text-sm font-bold text-white drop-shadow">
          {media.title}
        </p>

        <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] font-semibold">
          <span className="text-[#46d369]">{matchPct}% Match</span>
          <span className="border border-white/40 px-1 text-[10px] text-zinc-200">
            {maturity}
          </span>
          {media.year && <span className="text-zinc-300">{media.year}</span>}
          <span className="rounded-[2px] border border-white/40 px-1 text-[9px] text-zinc-200">
            {quality}
          </span>
          {ratingNum > 0 && (
            <span className="text-zinc-300">★ {formatRating(ratingNum)}</span>
          )}
        </div>

        {genreLabels.length > 0 && (
          <p className="mt-1 truncate text-[11px] text-zinc-300">
            {genreLabels.join("  •  ")}
          </p>
        )}
      </div>
    </motion.div>
  )

  return (
    <motion.div
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onClick={goToDetail}
      animate={
        inlineExpand
          ? {
              width: isTop10
                ? expanded
                  ? "clamp(500px, 44vw, 680px)"
                  : "clamp(240px, 22.2vw, 330px)"
                : expanded
                  ? "clamp(380px, 28vw, 480px)"
                  : "clamp(230px, 17.6vw, 310px)",
            }
          : undefined
      }
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      style={
        isTop10 && rank !== undefined
          ? { zIndex: 20 - rank }
          : undefined
      }
      className={cn(
        "relative shrink-0 cursor-pointer select-none",
        isTop10
          ? "overflow-visible"
          : "overflow-hidden rounded-[4px] bg-[#181818] ring-1 ring-white/[0.06]",
        inlineExpand
          ? isTop10
            ? "h-[380px] sm:h-[420px] lg:h-[460px]"
            : "h-[175px] sm:h-[195px] lg:h-[215px]"
          : "aspect-video w-full",
        !isTop10 && expanded && "z-20",
        className
      )}
    >
      <div
        className={cn(
          "relative h-full w-full overflow-hidden rounded-[4px] bg-[#181818]",
          isTop10 && "ring-1 ring-white/[0.06]"
        )}
      >
        {isTop10 && (portraitImageUrl || landscapeImageUrl) ? (
          <>
            {portraitImageUrl && (
              <motion.img
                src={portraitImageUrl}
                alt={media.title}
                loading="lazy"
                initial={false}
                animate={{
                  opacity: expanded && landscapeImageUrl ? 0 : 1,
                  scale: expanded ? 1.04 : 1,
                }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                className="h-full w-full object-cover"
              />
            )}
            {landscapeImageUrl && (
              <motion.img
                src={landscapeImageUrl}
                alt={media.title}
                loading="lazy"
                initial={false}
                animate={{
                  opacity: expanded ? 1 : 0,
                  scale: expanded ? 1 : 1.04,
                }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                className="pointer-events-none absolute inset-0 h-full w-full object-cover"
              />
            )}
          </>
        ) : baseImageUrl ? (
          <img
            src={baseImageUrl}
            alt={media.title}
            loading="lazy"
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-[#232323] text-zinc-500">
            <Icon name="movie" size={28} />
          </div>
        )}

        {!expanded && (
          <>
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/25" />
            {recentlyAdded && (
              <span className="absolute top-2 left-2 rounded-[2px] bg-[#e50914] px-1.5 py-0.5 text-[9px] font-bold tracking-wider text-white uppercase shadow">
                Recently Added
              </span>
            )}
            <div
              className={cn(
                "pointer-events-none absolute bottom-2",
                isTop10 ? "right-2.5 left-14" : "inset-x-2.5"
              )}
            >
              <p className="truncate text-xs font-semibold text-white drop-shadow">
                {media.title}
              </p>
              {episodeLabel && (
                <p className="text-[10px] font-medium text-zinc-300">
                  {episodeLabel}
                </p>
              )}
            </div>
          </>
        )}

        {expanded && renderExpandedOverlay()}

        {variant === "continue-watching" &&
          progressRatio !== undefined &&
          progressRatio > 0 && (
            <div className="absolute inset-x-0 bottom-0 z-20 h-[3px] bg-white/30">
              <div
                className="h-full bg-[#e50914]"
                style={{
                  width: `${Math.min(100, Math.max(3, progressRatio * 100))}%`,
                }}
              />
            </div>
          )}
      </div>

      {/* Top 10 Rank Overlay: tucked behind previous card, above own card, fades out on hover */}
      {isTop10 && rank !== undefined && (
        <motion.div
          aria-hidden="true"
          animate={{ opacity: expanded ? 0 : 1, scale: expanded ? 0.85 : 1 }}
          transition={{ duration: 0.12 }}
          className="pointer-events-none absolute bottom-0.5 -left-8 z-20 flex items-end select-none sm:-left-9"
        >
          <span
            className="text-[96px] leading-[0.74] font-black tracking-tighter sm:text-[116px] lg:text-[132px]"
            style={{
              fontFamily: "'Netflix Sans', sans-serif",
              color: "transparent",
              WebkitTextStroke: "2px rgba(255,255,255,0.75)",
            }}
          >
            {rank}
          </span>
        </motion.div>
      )}
    </motion.div>
  )
})
