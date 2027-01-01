import { motion } from "motion/react"
import { Button } from "@/components/ui/button"
import { cn, formatRating } from "@/core/utils"
import type { NormalizedMedia } from "@/domain/types/media.types"
import { Icon } from "../icon"

interface MediaCardExpandedOverlayProps {
  media: NormalizedMedia
  recentlyAdded?: boolean
  isTop10?: boolean
  rank?: number
  isSaved: boolean
  liked: boolean
  matchPct: number
  maturity: string
  quality: string
  ratingNum: number
  genreLabels: string[]
  onGoToDetail: () => void
  onGoToWatch: (e: React.MouseEvent) => void
  onToggleWatchlist: (e: React.MouseEvent) => void
  onToggleLike: (e: React.MouseEvent) => void
  onRemoveProgress?: () => void
}

export function MediaCardExpandedOverlay({
  media,
  recentlyAdded = false,
  isTop10 = false,
  rank,
  isSaved,
  liked,
  matchPct,
  maturity,
  quality,
  ratingNum,
  genreLabels,
  onGoToDetail,
  onGoToWatch,
  onToggleWatchlist,
  onToggleLike,
  onRemoveProgress,
}: MediaCardExpandedOverlayProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.2 }}
      className={cn(
        "absolute inset-0 flex flex-col justify-between bg-gradient-to-t from-black/95 via-black/45 to-black/20",
        isTop10 ? "p-5 sm:p-6" : "p-4"
      )}
    >
      <div className="flex items-start justify-between">
        {recentlyAdded ? (
          <span
            className={cn(
              "rounded-[2px] bg-[#e50914] font-bold tracking-[0.08em] text-white uppercase",
              isTop10 ? "px-2.5 py-1 text-[11px]" : "px-1.5 py-0.5 text-[9px]"
            )}
          >
            Recently Added
          </span>
        ) : (
          <span />
        )}
        <Button
          type="button"
          variant="outline"
          size="icon"
          aria-label={`More info about ${media.title}`}
          onClick={(e) => {
            e.stopPropagation()
            onGoToDetail()
          }}
          className={cn(
            "rounded-full border-foreground/50 bg-background/50 text-foreground hover:border-foreground hover:bg-background/80 dark:border-foreground/50 dark:bg-background/50 dark:hover:bg-background/80",
            isTop10 ? "h-9 w-9" : "h-7 w-7"
          )}
        >
          <Icon name="keyboard_arrow_down" size={isTop10 ? 22 : 18} />
        </Button>
      </div>

      <div>
        <div className={cn("flex items-center", isTop10 ? "mb-4 gap-2.5" : "mb-3 gap-2")}>
          <Button
            type="button"
            size="icon"
            aria-label={`Play ${media.title}`}
            onClick={onGoToWatch}
            className={cn(
              "rounded-full bg-foreground text-background hover:bg-foreground/85",
              isTop10 ? "h-10 w-10" : "h-8 w-8"
            )}
          >
            <Icon name="play_arrow" filled size={isTop10 ? 22 : 18} />
          </Button>

          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label={isSaved ? "Remove from My List" : "Add to My List"}
            onClick={onToggleWatchlist}
            className={cn(
              "rounded-full border-muted-foreground bg-background/55 text-foreground hover:border-foreground dark:border-muted-foreground dark:bg-background/55",
              isTop10 ? "h-10 w-10" : "h-8 w-8"
            )}
          >
            <Icon name={isSaved ? "check" : "add"} size={isTop10 ? 20 : 17} />
          </Button>

          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label="Like"
            onClick={onToggleLike}
            className={cn(
              "rounded-full text-foreground",
              isTop10 ? "h-10 w-10" : "h-8 w-8",
              liked
                ? "border-foreground bg-foreground/20 dark:border-foreground dark:bg-foreground/20"
                : "border-muted-foreground bg-background/55 hover:border-foreground dark:border-muted-foreground dark:bg-background/55"
            )}
          >
            <Icon name="thumb_up" filled={liked} size={isTop10 ? 18 : 15} />
          </Button>

          {onRemoveProgress && (
            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label="Remove from Continue Watching"
              onClick={(e) => {
                e.stopPropagation()
                onRemoveProgress()
              }}
              className={cn(
                "rounded-full border-muted-foreground bg-background/55 text-foreground hover:border-foreground dark:border-muted-foreground dark:bg-background/55",
                isTop10 ? "h-10 w-10" : "h-8 w-8"
              )}
            >
              <Icon name="close" size={isTop10 ? 18 : 16} />
            </Button>
          )}
        </div>

        {isTop10 && rank !== undefined && (
          <div className="mb-2 flex items-center gap-2">
            <span className="inline-flex items-center rounded-[2px] bg-[#e50914] px-2 py-0.5 text-[11px] font-bold tracking-[0.06em] text-white uppercase shadow">
              TOP 10
            </span>
            <span className="text-sm font-medium tracking-[0.01em] text-white drop-shadow">
              #{rank} in Movies Today
            </span>
          </div>
        )}

        <p
          className={cn(
            "truncate text-white drop-shadow",
            isTop10
              ? "text-xl leading-tight font-bold tracking-[0.005em] sm:text-2xl"
              : "text-[15px] leading-snug font-medium tracking-[0.01em]"
          )}
        >
          {media.title}
        </p>

        <div
          className={cn(
            "flex flex-wrap items-center font-normal tracking-[0.01em]",
            isTop10 ? "mt-2.5 gap-2.5 text-sm" : "mt-1.5 gap-2 text-xs"
          )}
        >
          <span className="font-medium text-[#46d369]">{matchPct}% Match</span>
          <span
            className={cn(
              "border border-white/40 px-1.5 py-px tracking-[0.03em] text-zinc-200",
              isTop10 ? "text-xs" : "text-[10px]"
            )}
          >
            {maturity}
          </span>
          {media.year && <span className="text-zinc-300">{media.year}</span>}
          <span
            className={cn(
              "rounded-[2px] border border-white/40 px-1.5 py-px tracking-[0.03em] text-zinc-200",
              isTop10 ? "text-xs" : "text-[10px]"
            )}
          >
            {quality}
          </span>
          {ratingNum > 0 && (
            <span className="text-zinc-300">★ {formatRating(ratingNum)}</span>
          )}
        </div>

        {isTop10 && media.overview && (
          <p className="mt-2.5 line-clamp-2 max-w-[92%] text-xs leading-relaxed tracking-[0.01em] text-zinc-200/90 sm:text-sm">
            {media.overview}
          </p>
        )}

        {genreLabels.length > 0 && (
          <p
            className={cn(
              "truncate tracking-[0.015em] text-zinc-300",
              isTop10 ? "mt-2.5 text-xs sm:text-sm" : "mt-1.5 text-xs"
            )}
          >
            {genreLabels.join("  •  ")}
          </p>
        )}
      </div>
    </motion.div>
  )
}
