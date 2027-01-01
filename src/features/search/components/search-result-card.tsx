import { memo } from "react"
import { Link } from "@tanstack/react-router"
import { motion } from "motion/react"
import { Button } from "@/components/ui/button"
import { cn, formatRating } from "@/core/utils"
import { Icon } from "@/design-system/components/icon"
import { useMediaCard } from "@/design-system/components/media-card/use-media-card"
import type { NormalizedMedia } from "@/domain/types/media.types"

interface SearchResultCardProps {
  media: NormalizedMedia
  index?: number
  variant?: "desktop" | "mobile"
}

export const SearchResultCard = memo(function SearchResultCard({
  media,
  index = 0,
  variant = "desktop",
}: SearchResultCardProps) {
  const {
    cardRef,
    logoUrl,
    expanded,
    liked,
    isSaved,
    portraitThumbUrl,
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
  } = useMediaCard(media, variant === "desktop")

  if (variant === "mobile") {
    return (
      <Link
        to="/movie/$movieId"
        params={{ movieId: String(media.id) }}
        search={{ type: media.mediaType }}
        className="group relative block overflow-hidden rounded-[4px] bg-card transition-transform duration-150 active:scale-[0.97]"
      >
        <div className="aspect-[2/3] w-full overflow-hidden">
          {portraitThumbUrl ? (
            <img
              src={portraitThumbUrl}
              alt={media.title}
              loading="lazy"
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-secondary text-muted-foreground">
              <Icon name="movie" size={28} />
            </div>
          )}
        </div>
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
        <div className="pointer-events-none absolute inset-x-2 bottom-2">
          <p className="truncate text-[11px] font-medium tracking-[0.01em] text-white/95 drop-shadow">
            {media.title}
          </p>
        </div>
      </Link>
    )
  }

  // Edge-aware origin for 3-col (md) and 4-col (lg) desktop grids
  const originClass = cn(
    index % 3 === 0
      ? "md:origin-left"
      : index % 3 === 2
        ? "md:origin-right"
        : "md:origin-center",
    index % 4 === 0
      ? "lg:origin-left"
      : index % 4 === 3
        ? "lg:origin-right"
        : "lg:origin-center"
  )

  return (
    <div
      ref={cardRef}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className={cn(
        "relative aspect-video w-full",
        expanded ? "z-30" : "z-0 hover:z-10"
      )}
    >
      <motion.div
        role="button"
        tabIndex={0}
        aria-label={media.title}
        onClick={goToDetail}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault()
            goToDetail()
          }
        }}
        animate={{
          scale: expanded ? 1.16 : 1,
          y: expanded ? -8 : 0,
        }}
        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
        className={cn(
          "cursor-pointer overflow-hidden rounded-[6px] bg-card ring-1 transition-shadow duration-200 outline-none select-none focus-visible:ring-2 focus-visible:ring-primary",
          originClass,
          expanded
            ? "absolute inset-x-0 top-0 shadow-[0_18px_40px_rgba(0,0,0,0.9)] ring-white/15"
            : "relative h-full w-full ring-white/[0.06]"
        )}
      >
        {/* 16:9 Artwork (stays completely unobstructed on hover) */}
        <div className="relative aspect-video w-full overflow-hidden bg-secondary">
          {landscapeImageUrl ? (
            <img
              src={landscapeImageUrl}
              alt={media.title}
              loading="lazy"
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-muted-foreground">
              <Icon name="movie" size={28} />
            </div>
          )}

          {!expanded && (
            <>
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
              <div className="pointer-events-none absolute inset-x-3 bottom-3 flex items-end justify-between gap-2">
                {logoUrl ? (
                  <img
                    src={logoUrl}
                    alt={media.title}
                    loading="lazy"
                    className="max-h-12 w-auto max-w-[82%] object-contain drop-shadow-md sm:max-h-14"
                  />
                ) : (
                  <p className="truncate text-sm font-medium tracking-[0.01em] text-white drop-shadow">
                    {media.title}
                  </p>
                )}
                {media.year && (
                  <span className="shrink-0 text-[11px] font-normal text-zinc-300/90">
                    {media.year}
                  </span>
                )}
              </div>
            </>
          )}
        </div>

        {/* Netflix Pop-Out Drawer Underneath Artwork */}
        {expanded && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.16 }}
            className="space-y-2.5 bg-card p-3.5"
          >
            <div className="flex items-center gap-1.5">
              <Button
                type="button"
                size="icon"
                aria-label={`Play ${media.title}`}
                onClick={goToWatch}
                className="h-8 w-8 rounded-full bg-foreground text-background hover:bg-foreground/85"
              >
                <Icon name="play_arrow" filled size={18} />
              </Button>

              <Button
                type="button"
                variant="outline"
                size="icon"
                aria-label={
                  isSaved ? "Remove from My List" : "Add to My List"
                }
                onClick={handleToggleWatchlist}
                className="h-8 w-8 rounded-full border-muted-foreground bg-transparent text-foreground hover:border-foreground dark:border-muted-foreground"
              >
                <Icon name={isSaved ? "check" : "add"} size={17} />
              </Button>

              <Button
                type="button"
                variant="outline"
                size="icon"
                aria-label="Like"
                onClick={handleToggleLike}
                className={cn(
                  "h-8 w-8 rounded-full text-foreground",
                  liked
                    ? "border-foreground bg-foreground/20 dark:border-foreground"
                    : "border-muted-foreground bg-transparent hover:border-foreground dark:border-muted-foreground"
                )}
              >
                <Icon name="thumb_up" filled={liked} size={15} />
              </Button>

              <Button
                type="button"
                variant="outline"
                size="icon"
                aria-label={`More info about ${media.title}`}
                onClick={(e) => {
                  e.stopPropagation()
                  goToDetail()
                }}
                className="ml-auto h-8 w-8 rounded-full border-muted-foreground bg-transparent text-foreground hover:border-foreground dark:border-muted-foreground"
              >
                <Icon name="keyboard_arrow_down" size={18} />
              </Button>
            </div>

            <p className="truncate text-sm font-medium tracking-[0.01em] text-foreground">
              {media.title}
            </p>

            <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-medium">
              <span className="text-[#46d369]">{matchPct}% Match</span>
              <span className="border border-white/35 px-1 py-px text-[10px] text-zinc-300">
                {maturity}
              </span>
              {media.year && (
                <span className="text-muted-foreground">{media.year}</span>
              )}
              {ratingNum > 0 && (
                <span className="inline-flex items-center gap-0.5 text-muted-foreground">
                  <span className="text-yellow-400">★</span>{" "}
                  {formatRating(ratingNum)}
                </span>
              )}
            </div>

            {genreLabels.length > 0 && (
              <p className="truncate text-[11px] tracking-[0.01em] text-muted-foreground">
                {genreLabels.join("  •  ")}
              </p>
            )}
          </motion.div>
        )}
      </motion.div>
    </div>
  )
})
