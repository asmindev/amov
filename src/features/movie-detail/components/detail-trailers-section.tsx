import { useTranslation } from "react-i18next"
import { Icon } from "@/design-system/components/icon"
import type { TmdbVideo } from "@/domain/types/media.types"

interface DetailTrailersSectionProps {
  videos: TmdbVideo[]
  onSelectVideo: (key: string) => void
}

export function DetailTrailersSection({
  videos,
  onSelectVideo,
}: DetailTrailersSectionProps) {
  const { t } = useTranslation()
  if (videos.length === 0) return null

  return (
    <section>
      <h2 className="mb-4 text-xl font-medium tracking-[0.015em] text-white">
        {t("detail.trailersAndMore")}
      </h2>
      <div className="no-scrollbar flex gap-4 overflow-x-auto pb-2">
        {videos.map((video) => (
          <button
            key={video.id}
            type="button"
            onClick={() => onSelectVideo(video.key)}
            className="group w-64 shrink-0 text-left sm:w-72"
          >
            <div className="relative aspect-video w-full overflow-hidden rounded-[6px] bg-card ring-1 ring-white/[0.08]">
              <img
                src={`https://img.youtube.com/vi/${video.key}/hqdefault.jpg`}
                alt={video.name}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
              <div className="absolute inset-0 flex items-center justify-center bg-black/35 transition group-hover:bg-black/20">
                <Icon
                  name="play_circle"
                  size={44}
                  className="text-white/90 drop-shadow transition-transform group-hover:scale-110"
                />
              </div>
              <span className="absolute bottom-2 left-2 rounded-[2px] bg-black/75 px-1.5 py-0.5 text-[10px] font-medium tracking-[0.04em] text-zinc-200 uppercase">
                {video.type}
              </span>
            </div>
            <p className="mt-2 truncate text-xs font-medium text-zinc-200 group-hover:text-white sm:text-sm">
              {video.name}
            </p>
          </button>
        ))}
      </div>
    </section>
  )
}
