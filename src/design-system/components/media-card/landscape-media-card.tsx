import { memo } from "react"
import { motion } from "motion/react"
import { cn } from "@/core/utils"
import { Icon } from "../icon"
import { MediaCardExpandedOverlay } from "./media-card-overlay"
import type { MediaCardProps } from "./types"
import { useMediaCard } from "./use-media-card"

export const LandscapeMediaCard = memo(function LandscapeMediaCard({
  media,
  variant = "landscape",
  inlineExpand = true,
  recentlyAdded = false,
  progressRatio,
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
                ? "clamp(380px, 28vw, 480px)"
                : "clamp(230px, 17.6vw, 310px)",
            }
          : undefined
      }
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      className={cn(
        "relative shrink-0 cursor-pointer overflow-hidden rounded-[4px] bg-[#181818] ring-1 ring-white/[0.06] select-none",
        inlineExpand ? "h-[175px] sm:h-[195px] lg:h-[215px]" : "aspect-video w-full",
        expanded && "z-20",
        className
      )}
    >
      {landscapeImageUrl ? (
        <img
          src={landscapeImageUrl}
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
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-black/25" />
          {recentlyAdded && (
            <span className="absolute top-2.5 left-2.5 rounded-[2px] bg-[#e50914] px-2 py-0.5 text-[10px] font-bold tracking-[0.08em] text-white uppercase shadow">
              Recently Added
            </span>
          )}
          <div className="pointer-events-none absolute inset-x-3.5 bottom-4">
            {logoUrl ? (
              <img
                src={logoUrl}
                alt={media.title}
                loading="lazy"
                className="max-h-12 w-auto max-w-[82%] object-contain drop-shadow-md sm:max-h-14"
              />
            ) : (
              <p className="truncate text-sm leading-snug font-medium tracking-[0.01em] text-white drop-shadow sm:text-[15px]">
                {media.title}
              </p>
            )}
            {episodeLabel && (
              <p className="mt-0.5 text-xs font-normal tracking-[0.015em] text-zinc-300">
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
    </motion.div>
  )
})
