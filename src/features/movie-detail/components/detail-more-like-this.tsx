import { Link } from "@tanstack/react-router"
import { useTranslation } from "react-i18next"
import { Button } from "@/components/ui/button"
import { cn } from "@/core/utils"
import { Icon } from "@/design-system/components/icon"
import { MediaCard } from "@/design-system/components/media-card"
import {
  getMatchPercentage,
  getMaturityLabel,
} from "@/domain/helpers/media-badges"
import { getTmdbImageUrl } from "@/domain/helpers/tmdb-image"
import {
  normalizeMediaItem,
  type MediaType,
  type TmdbMediaItem,
} from "@/domain/types/media.types"
import type { WatchlistEntry } from "@/state/library.store"

interface DetailMoreLikeThisProps {
  items: TmdbMediaItem[]
  mediaType: MediaType
  visibleOnMobile: boolean
  isInWatchlist: (type: MediaType, id: string | number) => boolean
  onToggleWatchlist: (entry: Omit<WatchlistEntry, "addedAt">) => void
}

export function DetailMoreLikeThis({
  items,
  mediaType,
  visibleOnMobile,
  isInWatchlist,
  onToggleWatchlist,
}: DetailMoreLikeThisProps) {
  const { t } = useTranslation()
  if (items.length === 0) return null

  return (
    <section className={cn(!visibleOnMobile && "hidden md:block")}>
      <h2 className="mb-5 text-xl font-medium tracking-[0.015em] text-white">
        {t("detail.moreLikeThis")}
      </h2>

      {/* Mobile 3-col portrait grid */}
      <div className="grid grid-cols-3 gap-2.5 md:hidden">
        {items.map((item) => (
          <MediaCard
            key={item.id}
            media={normalizeMediaItem(item, mediaType)}
            variant="portrait"
          />
        ))}
      </div>

      {/* Desktop 3-col Netflix cards */}
      <div className="hidden grid-cols-3 gap-4 md:grid">
        {items.map((item) => {
          const rec = normalizeMediaItem(item, mediaType)
          const thumb = getTmdbImageUrl(
            rec.backdropPath || rec.posterPath,
            "w780"
          )
          const recMatch = getMatchPercentage(rec.rating, 92)
          const recSaved = isInWatchlist(rec.mediaType, rec.id)
          return (
            <Link
              key={rec.id}
              to="/movie/$movieId"
              params={{ movieId: String(rec.id) }}
              search={{ type: rec.mediaType }}
              className="group flex flex-col overflow-hidden rounded-[6px] bg-secondary transition hover:bg-accent"
            >
              <div className="relative aspect-video w-full bg-card">
                {thumb && (
                  <img
                    src={thumb}
                    alt={rec.title}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-secondary/80 via-transparent to-black/25" />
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
                    <span className="text-[#46d369]">{recMatch}% Match</span>
                    <span className="border border-white/35 px-1.5 py-px text-[10px] text-zinc-300">
                      {getMaturityLabel(false)}
                    </span>
                    {rec.year && (
                      <span className="text-zinc-400">{rec.year}</span>
                    )}
                  </div>

                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    aria-label={
                      recSaved ? "Remove from My List" : "Add to My List"
                    }
                    onClick={(e) => {
                      e.preventDefault()
                      e.stopPropagation()
                      onToggleWatchlist({
                        id: String(rec.id),
                        type: rec.mediaType,
                        title: rec.title,
                        posterPath: rec.posterPath,
                      })
                    }}
                    className="h-8 w-8 shrink-0 rounded-full border-muted-foreground bg-background/35 text-foreground hover:border-foreground dark:border-muted-foreground dark:bg-background/35"
                  >
                    <Icon name={recSaved ? "check" : "add"} size={17} />
                  </Button>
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
  )
}
