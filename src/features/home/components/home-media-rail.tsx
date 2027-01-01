import { MediaCard } from "@/design-system/components/media-card"
import { MediaCarousel } from "@/design-system/components/media-carousel"
import {
  normalizeMediaItem,
  type MediaType,
  type TmdbMediaItem,
} from "@/domain/types/media.types"

interface HomeMediaRailProps {
  title: string
  items: TmdbMediaItem[]
  mediaType: MediaType
  isLoading: boolean
  recentlyAddedCount?: number
  className?: string
}

export function HomeMediaRail({
  title,
  items,
  mediaType,
  isLoading,
  recentlyAddedCount = 0,
  className,
}: HomeMediaRailProps) {
  return (
    <MediaCarousel title={title} isLoading={isLoading} className={className}>
      {items.map((item, idx) => {
        const media = normalizeMediaItem(item, mediaType)
        const recentlyAdded = idx < recentlyAddedCount
        return (
          <div key={item.id} className="shrink-0">
            <MediaCard
              media={media}
              variant="landscape"
              recentlyAdded={recentlyAdded}
              className="hidden md:block"
            />
            <MediaCard
              media={media}
              variant="portrait"
              recentlyAdded={recentlyAdded}
              className="w-[114px] md:hidden"
            />
          </div>
        )
      })}
    </MediaCarousel>
  )
}
