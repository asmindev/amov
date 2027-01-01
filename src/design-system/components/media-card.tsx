import { memo, useEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"
import { Link, useNavigate } from "@tanstack/react-router"
import { AnimatePresence, motion } from "motion/react"
import { cn, formatRating } from "@/core/utils"
import { getMaturityLabel, getQualityLabel } from "@/domain/helpers/media-badges"
import { getTmdbImageUrl } from "@/domain/helpers/tmdb-image"
import type { NormalizedMedia } from "@/domain/types/media.types"
import { useLibraryStore } from "@/state/library.store"
import { Icon } from "./icon"

interface MediaCardProps {
  media: NormalizedMedia
  variant?: "landscape" | "portrait" | "continue-watching"
  progressRatio?: number
  episodeLabel?: string
  onRemoveProgress?: () => void
  className?: string
}

interface HoverRect {
  top: number
  left: number
  width: number
  height: number
}

export const MediaCard = memo(function MediaCard({
  media,
  variant = "landscape",
  progressRatio,
  episodeLabel,
  onRemoveProgress,
  className,
}: MediaCardProps) {
  const navigate = useNavigate()
  const cardRef = useRef<HTMLDivElement | null>(null)
  const [hoverRect, setHoverRect] = useState<HoverRect | null>(null)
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

  useEffect(() => {
    if (!hoverRect) return
    const close = () => setHoverRect(null)
    window.addEventListener("scroll", close, { passive: true, capture: true })
    window.addEventListener("resize", close, { passive: true })
    return () => {
      window.removeEventListener("scroll", close, { capture: true })
      window.removeEventListener("resize", close)
    }
  }, [hoverRect])

  const isPortrait = variant === "portrait"
  const imageUrl = isPortrait
    ? getTmdbImageUrl(media.posterPath || media.backdropPath, "w342")
    : getTmdbImageUrl(media.backdropPath || media.posterPath, "w780")

  const ratingNum = media.rating ?? 0
  const matchPct =
    ratingNum > 0 ? Math.min(99, Math.round(ratingNum * 10 + 14)) : 92
  const quality = getQualityLabel(media.popularity, media.releaseDate)
  const maturity = getMaturityLabel(false)

  const handleMouseEnter = () => {
    if (isPortrait) return
    hoverTimerRef.current = setTimeout(() => {
      const el = cardRef.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      const targetW = Math.round(rect.width * 1.28)
      const targetH = Math.round(rect.height * 1.28)
      const rawLeft = rect.left - (targetW - rect.width) / 2
      const clampedLeft = Math.max(
        16,
        Math.min(rawLeft, window.innerWidth - targetW - 16)
      )
      const rawTop = rect.top - (targetH - rect.height) / 2 - 24
      const clampedTop = Math.max(76, rawTop)
      setHoverRect({
        top: clampedTop,
        left: clampedLeft,
        width: targetW,
        height: targetH,
      })
    }, 300)
  }

  const handleMouseLeave = () => {
    if (hoverTimerRef.current) {
      clearTimeout(hoverTimerRef.current)
      hoverTimerRef.current = null
    }
  }

  const goToDetail = () => {
    setHoverRect(null)
    void navigate({
      to: "/movie/$movieId",
      params: { movieId: String(media.id) },
      search: { type: media.mediaType },
    })
  }

  const goToWatch = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setHoverRect(null)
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
          {imageUrl ? (
            <img
              src={imageUrl}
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
        <span className="absolute top-1.5 left-1.5 flex h-4 w-4 items-center justify-center rounded-[2px] bg-[#e50914] text-[10px] font-black text-white shadow">
          A
        </span>
      </Link>
    )
  }

  return (
    <>
      <div
        ref={cardRef}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onClick={goToDetail}
        className={cn(
          "group relative aspect-video shrink-0 cursor-pointer overflow-hidden rounded-[4px] bg-[#181818] select-none",
          className
        )}
      >
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={media.title}
            loading="lazy"
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-[#232323] text-zinc-500">
            <Icon name="movie" size={28} />
          </div>
        )}

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20" />

        <span className="absolute top-2 left-2 flex h-4 w-4 items-center justify-center rounded-[2px] bg-[#e50914] text-[10px] font-black text-white shadow">
          A
        </span>

        <div className="pointer-events-none absolute inset-x-2.5 bottom-2">
          <p className="truncate text-xs font-semibold text-white drop-shadow">
            {media.title}
          </p>
          {episodeLabel && (
            <p className="text-[10px] font-medium text-zinc-300">
              {episodeLabel}
            </p>
          )}
        </div>

        {variant === "continue-watching" &&
          progressRatio !== undefined &&
          progressRatio > 0 && (
            <div className="absolute inset-x-0 bottom-0 h-[3px] bg-white/30">
              <div
                className="h-full bg-[#e50914]"
                style={{
                  width: `${Math.min(100, Math.max(3, progressRatio * 100))}%`,
                }}
              />
            </div>
          )}
      </div>

      {/* Portal Floating Preview Card with Motion animation */}
      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {hoverRect && (
              <motion.div
                key={`preview-${media.mediaType}-${media.id}`}
                onMouseLeave={() => setHoverRect(null)}
                initial={{ opacity: 0, scale: 0.82, y: 14 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.88, y: 8 }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                style={{
                  position: "fixed",
                  top: `${hoverRect.top}px`,
                  left: `${hoverRect.left}px`,
                  width: `${hoverRect.width}px`,
                  transformOrigin: "center center",
                }}
                className="z-[9999] overflow-hidden rounded-[6px] bg-[#181818] shadow-[0_18px_48px_rgba(0,0,0,0.95)] ring-1 ring-white/15"
              >
                <div
                  onClick={goToDetail}
                  className="relative aspect-video w-full cursor-pointer bg-[#232323]"
                >
                  {imageUrl ? (
                    <img
                      src={imageUrl}
                      alt={media.title}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-zinc-500">
                      <Icon name="movie" size={32} />
                    </div>
                  )}
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#181818] via-transparent to-black/20" />
                  <span className="absolute top-2.5 left-2.5 flex h-4 w-4 items-center justify-center rounded-[2px] bg-[#e50914] text-[10px] font-black text-white shadow">
                    A
                  </span>
                </div>

                <div className="p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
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
                        aria-label={
                          isSaved ? "Remove from My List" : "Add to My List"
                        }
                        onClick={(e) => {
                          e.stopPropagation()
                          toggleWatchlist({
                            id: String(media.id),
                            type: media.mediaType,
                            title: media.title,
                            posterPath: media.posterPath,
                          })
                        }}
                        className="flex h-8 w-8 items-center justify-center rounded-full border border-zinc-400 text-white transition hover:border-white"
                      >
                        <Icon name={isSaved ? "check" : "add"} size={17} />
                      </button>

                      {onRemoveProgress && (
                        <button
                          type="button"
                          aria-label="Remove from Continue Watching"
                          onClick={(e) => {
                            e.stopPropagation()
                            setHoverRect(null)
                            onRemoveProgress()
                          }}
                          className="flex h-8 w-8 items-center justify-center rounded-full border border-zinc-400 text-white transition hover:border-white"
                        >
                          <Icon name="close" size={16} />
                        </button>
                      )}
                    </div>

                    <button
                      type="button"
                      aria-label={`More info about ${media.title}`}
                      onClick={goToDetail}
                      className="flex h-8 w-8 items-center justify-center rounded-full border border-zinc-400 text-white transition hover:border-white"
                    >
                      <Icon name="keyboard_arrow_down" size={20} />
                    </button>
                  </div>

                  <p className="mt-2.5 truncate text-sm font-bold text-white">
                    {media.title}
                  </p>

                  <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] font-semibold">
                    <span className="text-[#46d369]">{matchPct}% Match</span>
                    <span className="border border-white/40 px-1 text-[10px] text-zinc-200">
                      {maturity}
                    </span>
                    {media.year && (
                      <span className="text-zinc-300">{media.year}</span>
                    )}
                    <span className="rounded-[2px] border border-white/40 px-1 text-[9px] text-zinc-200">
                      {quality}
                    </span>
                    {ratingNum > 0 && (
                      <span className="text-zinc-400">
                        ★ {formatRating(ratingNum)}
                      </span>
                    )}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </>
  )
})
