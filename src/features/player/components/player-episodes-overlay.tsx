import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/core/utils"
import { Icon } from "@/design-system/components/icon"
import { getTmdbImageUrl } from "@/domain/helpers/tmdb-image"
import type { TmdbEpisode, TmdbSeasonSummary } from "@/domain/types/media.types"

interface PlayerEpisodesOverlayProps {
  seasons: TmdbSeasonSummary[]
  drawerSeason: number
  currentSeason?: number
  currentEpisode?: number
  episodes: TmdbEpisode[]
  isLoading: boolean
  onChangeSeason: (season: number) => void
  onSelectEpisode: (season: number, episode: number) => void
  onClose: () => void
}

export function PlayerEpisodesOverlay({
  seasons,
  drawerSeason,
  currentSeason,
  currentEpisode,
  episodes,
  isLoading,
  onChangeSeason,
  onSelectEpisode,
  onClose,
}: PlayerEpisodesOverlayProps) {
  return (
    <div className="absolute right-0 bottom-14 z-40 flex max-h-[65vh] w-[340px] flex-col rounded-[6px] border border-border bg-popover/95 shadow-2xl backdrop-blur-xl sm:w-[440px]">
      <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
        <div className="flex items-center gap-3">
          <p className="text-sm font-medium tracking-[0.01em] text-foreground">
            Episodes
          </p>
          <Select
            value={String(drawerSeason)}
            onValueChange={(val) => {
              if (val !== null) onChangeSeason(Number(val))
            }}
          >
            <SelectTrigger className="h-8 min-w-[115px] rounded-[4px] border-border bg-secondary px-2.5 text-xs font-medium text-foreground dark:bg-secondary">
              <SelectValue>Season {drawerSeason}</SelectValue>
            </SelectTrigger>
            <SelectContent className="border-border bg-popover text-popover-foreground">
              {seasons.map((s) => (
                <SelectItem key={s.id} value={String(s.season_number)}>
                  Season {s.season_number}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <Button
          type="button"
          variant="ghost"
          size="icon-xs"
          aria-label="Close episodes"
          onClick={onClose}
          className="rounded-full text-muted-foreground hover:text-foreground"
        >
          <Icon name="close" size={16} />
        </Button>
      </div>

      <div className="flex-1 space-y-1.5 overflow-y-auto p-2.5">
        {isLoading ? (
          Array.from({ length: 4 }).map((_, idx) => (
            <Skeleton key={idx} className="h-20 rounded-[4px] bg-secondary" />
          ))
        ) : episodes.length === 0 ? (
          <p className="py-8 text-center text-xs text-muted-foreground">
            No episodes available for Season {drawerSeason}.
          </p>
        ) : (
          episodes.map((ep) => {
            const isCurrent =
              drawerSeason === currentSeason &&
              ep.episode_number === currentEpisode
            const still = getTmdbImageUrl(ep.still_path, "w300")
            return (
              <button
                key={ep.id}
                type="button"
                onClick={() => onSelectEpisode(drawerSeason, ep.episode_number)}
                className={cn(
                  "group flex w-full items-center gap-3 rounded-[4px] p-2 text-left transition",
                  isCurrent
                    ? "bg-accent ring-1 ring-white/20"
                    : "hover:bg-accent/70"
                )}
              >
                <div className="relative aspect-video w-28 shrink-0 overflow-hidden rounded-[4px] bg-secondary">
                  {still && (
                    <img
                      src={still}
                      alt={ep.name}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  )}
                  <div
                    className={cn(
                      "absolute inset-0 flex items-center justify-center bg-black/45 transition",
                      isCurrent
                        ? "opacity-100"
                        : "opacity-0 group-hover:opacity-100"
                    )}
                  >
                    <Icon
                      name={isCurrent ? "equalizer" : "play_circle"}
                      size={26}
                      className={isCurrent ? "text-primary" : "text-white"}
                    />
                  </div>
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-xs font-medium text-foreground sm:text-sm">
                      {ep.episode_number}. {ep.name}
                    </p>
                    {ep.runtime && (
                      <span className="shrink-0 text-[11px] text-muted-foreground">
                        {ep.runtime}m
                      </span>
                    )}
                  </div>
                  {isCurrent && (
                    <span className="mt-0.5 inline-block text-[10px] font-bold tracking-[0.06em] text-primary uppercase">
                      Playing
                    </span>
                  )}
                  {ep.overview && !isCurrent && (
                    <p className="mt-1 line-clamp-2 text-[11px] leading-snug text-muted-foreground">
                      {ep.overview}
                    </p>
                  )}
                </div>
              </button>
            )
          })
        )}
      </div>
    </div>
  )
}
