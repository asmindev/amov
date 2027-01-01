import { memo } from "react"
import { motion } from "motion/react"
import { cn } from "@/core/utils"
import { Icon } from "../icon"
import { MediaCardExpandedOverlay } from "./media-card-overlay"
import type { MediaCardProps } from "./types"
import { useMediaCard } from "./use-media-card"

export const Top10MediaCard = memo(function Top10MediaCard({
  media,
  inlineExpand = true,
  rank,
  recentlyAdded = false,
  episodeLabel,
  onRemoveProgress,
  className,
}: MediaCardProps) {
  const {
    cardRef,
    logoUrl,
    expanded,
    liked,
    isSaved,
    portraitImageUrl,
    landscapeImageUrl,
    ratingNum,
    matchPct,
    maturity,
    genreLabels,
    handleMouseEnter,
    handleMouseLeave,
    goToDetail,
    goToWatch,
    handleToggleWatchlist,
    handleToggleLike,
  } = useMediaCard(media)

  return (
    <motion.div
      ref={cardRef}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onClick={goToDetail}
      animate={
        inlineExpand
          ? {
              width: expanded
                ? "clamp(500px, 44vw, 680px)"
                : "clamp(240px, 22.2vw, 330px)",
            }
          : undefined
      }
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      style={rank !== undefined ? { zIndex: 20 - rank } : undefined}
      className={cn(
        "relative shrink-0 cursor-pointer overflow-visible select-none",
        inlineExpand
          ? "h-[380px] sm:h-[420px] lg:h-[460px]"
          : "aspect-[9/16] w-full",
        className
      )}
    >
      <div className="relative h-full w-full overflow-hidden rounded-[4px] bg-[#181818] ring-1 ring-white/[0.06]">
        {portraitImageUrl || landscapeImageUrl ? (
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
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-[#232323] text-zinc-500">
            <Icon name="movie" size={28} />
          </div>
        )}

        {!expanded && (
          <>
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-black/25" />
            {recentlyAdded && (
              <span className="absolute top-2.5 left-2.5 rounded-[2px] bg-[#e50914] px-2 py-1 text-[10px] font-bold tracking-[0.08em] text-white uppercase shadow">
                Recently Added
              </span>
            )}
            <div className="pointer-events-none absolute right-4 bottom-5 left-16 sm:bottom-6">
              {logoUrl ? (
                <img
                  src={logoUrl}
                  alt={media.title}
                  loading="lazy"
                  className="max-h-20 w-auto max-w-[92%] object-contain drop-shadow-md sm:max-h-24"
                />
              ) : (
                <p className="truncate text-base leading-snug font-medium tracking-[0.01em] text-white drop-shadow sm:text-lg">
                  {media.title}
                </p>
              )}
              {episodeLabel && (
                <p className="mt-1 text-xs font-normal tracking-[0.015em] text-zinc-300 sm:text-sm">
                  {episodeLabel}
                </p>
              )}
            </div>
          </>
        )}

        {expanded && (
          <MediaCardExpandedOverlay
            media={media}
            recentlyAdded={recentlyAdded}
            isTop10
            rank={rank}
            isSaved={isSaved}
            liked={liked}
            matchPct={matchPct}
            maturity={maturity}
            ratingNum={ratingNum}
            genreLabels={genreLabels}
            onGoToDetail={goToDetail}
            onGoToWatch={goToWatch}
            onToggleWatchlist={handleToggleWatchlist}
            onToggleLike={handleToggleLike}
            onRemoveProgress={onRemoveProgress}
          />
        )}
      </div>

      {rank !== undefined && (
        <motion.div
          aria-hidden="true"
          animate={{ opacity: expanded ? 0 : 1, scale: expanded ? 0.85 : 1 }}
          transition={{ duration: 0.12 }}
          className="pointer-events-none absolute bottom-2.5 -left-8 z-20 flex items-end select-none sm:bottom-3 sm:-left-9"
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
