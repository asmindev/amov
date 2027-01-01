import { memo } from "react"
import { Link } from "@tanstack/react-router"
import { cn } from "@/core/utils"
import { Icon } from "../icon"
import type { MediaCardProps } from "./types"
import { useMediaCard } from "./use-media-card"

export const PortraitMediaCard = memo(function PortraitMediaCard({
  media,
  recentlyAdded = false,
  className,
}: MediaCardProps) {
  const { portraitThumbUrl } = useMediaCard(media, false)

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
        {portraitThumbUrl ? (
          <img
            src={portraitThumbUrl}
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
      {recentlyAdded && (
        <span className="absolute inset-x-3 bottom-3 rounded-[2px] bg-[#e50914] py-0.5 text-center text-[10px] font-bold tracking-[0.08em] text-white uppercase shadow">
          Recently Added
        </span>
      )}
    </Link>
  )
})
