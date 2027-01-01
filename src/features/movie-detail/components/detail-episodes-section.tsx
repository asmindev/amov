import { Link } from "@tanstack/react-router"
import { useTranslation } from "react-i18next"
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

interface DetailEpisodesSectionProps {
  mediaId: number
  seasons: TmdbSeasonSummary[]
  selectedSeason: number
  onSelectSeason: (season: number) => void
  episodes: TmdbEpisode[]
  isLoading: boolean
  visibleOnMobile: boolean
  fallbackImageUrl?: string | null
}

export function DetailEpisodesSection({
  mediaId,
  seasons,
  selectedSeason,
  onSelectSeason,
  episodes,
  isLoading,
  visibleOnMobile,
  fallbackImageUrl,
}: DetailEpisodesSectionProps) {
  const { t } = useTranslation()
  return (
    <section className={cn(!visibleOnMobile && "hidden md:block")}>
      <div className="mb-5 flex items-center justify-between">
        <h2 className="text-xl font-medium tracking-[0.015em] text-white">
          {t("detail.episodes")}
        </h2>
        <Select
          value={String(selectedSeason)}
          onValueChange={(val) => {
            if (val !== null) onSelectSeason(Number(val))
          }}
        >
          <SelectTrigger className="h-9 min-w-[130px] rounded-[4px] border-border bg-popover px-3.5 text-sm font-medium text-foreground hover:border-foreground/40 dark:bg-popover">
            <SelectValue>
              {t("common.season")} {selectedSeason}
            </SelectValue>
          </SelectTrigger>
          <SelectContent className="border-border bg-popover text-popover-foreground">
            {seasons.map((s) => (
              <SelectItem key={s.id} value={String(s.season_number)}>
                {t("common.season")} {s.season_number}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, idx) => (
            <Skeleton key={idx} className="h-24 rounded-[4px] bg-secondary" />
          ))}
        </div>
      ) : (
        <div className="divide-y divide-white/10">
          {episodes.map((ep) => {
            const still = getTmdbImageUrl(ep.still_path, "w300") ?? fallbackImageUrl
            return (
              <Link
                key={ep.id}
                to="/watch/$mediaType/$id"
                params={{ mediaType: "tv", id: String(mediaId) }}
                search={{ s: selectedSeason, e: ep.episode_number }}
                className="group flex items-center gap-4 rounded-[4px] py-4 transition hover:bg-[#232323]/70 sm:px-4"
              >
                <span className="hidden w-7 text-center text-lg font-medium text-zinc-400 sm:block">
                  {ep.episode_number}
                </span>

                <div className="relative aspect-video w-32 shrink-0 overflow-hidden rounded-[4px] bg-[#232323] sm:w-40">
                  {still ? (
                    <img
                      src={still}
                      alt={ep.name}
                      loading="lazy"
                      className={cn(
                        "h-full w-full object-cover",
                        !ep.still_path && "opacity-75"
                      )}
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-zinc-500">
                      <Icon name="movie" size={24} />
                    </div>
                  )}
                  <div className="absolute inset-0 flex items-center justify-center bg-black/45 opacity-0 transition group-hover:opacity-100">
                    <Icon
                      name="play_circle"
                      size={36}
                      className="text-white"
                    />
                  </div>
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-3">
                    <p className="truncate text-sm font-medium tracking-[0.01em] text-white sm:text-base">
                      {ep.episode_number}. {ep.name}
                    </p>
                    {ep.runtime && (
                      <span className="shrink-0 text-xs text-zinc-400 sm:text-sm">
                        {ep.runtime}m
                      </span>
                    )}
                  </div>
                  {ep.overview ? (
                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-zinc-400 sm:text-sm">
                      {ep.overview}
                    </p>
                  ) : ep.air_date ? (
                    <p className="mt-1.5 text-xs text-zinc-500 sm:text-sm">
                      {t("detail.airDate")}: {ep.air_date}
                    </p>
                  ) : null}
                </div>
              </Link>
            )
          })}
        </div>
      )}
    </section>
  )
}
