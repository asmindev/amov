import { useTranslation } from "react-i18next"
import { MediaCard } from "@/design-system/components/media-card"
import { MediaCarousel } from "@/design-system/components/media-carousel"
import type { WatchProgressRecord } from "@/domain/types/player.types"

interface HomeContinueWatchingProps {
  items: Array<[string, WatchProgressRecord]>
  onRemoveProgress: (key: string) => void
}

export function HomeContinueWatching({
  items,
  onRemoveProgress,
}: HomeContinueWatchingProps) {
  const { t } = useTranslation()
  if (items.length === 0) return null

  return (
    <MediaCarousel title={t("home.continueWatching")}>
      {items.map(([key, rec]) => {
        const ratio = rec.duration > 0 ? rec.currentTime / rec.duration : 0.1
        const media = {
          id: Number(rec.mediaId),
          mediaType: rec.mediaType,
          title: rec.title,
          originalTitle: rec.title,
          overview: "",
          posterPath: rec.posterPath,
          backdropPath: rec.backdropPath,
          releaseDate: "",
          year: "",
          rating: 0,
          popularity: 100,
          genreIds: [],
        }
        return (
          <MediaCard
            key={key}
            media={media}
            variant="continue-watching"
            progressRatio={ratio}
            episodeLabel={
              rec.mediaType === "tv" && rec.season && rec.episode
                ? `S${rec.season}:E${rec.episode}`
                : undefined
            }
            onRemoveProgress={() => onRemoveProgress(key)}
          />
        )
      })}
    </MediaCarousel>
  )
}
