import { motion } from "motion/react"
import type { MediaType } from "@/domain/types/media.types"

interface PlayerPauseOverlayProps {
  visible: boolean
  title: string
  logoUrl: string | null
  overview: string
  year?: string
  mediaType: MediaType
  season?: number
  episode?: number
  episodeTitle?: string
}

export function PlayerPauseOverlay({
  visible,
  title,
  logoUrl,
  overview,
  year,
  mediaType,
  season,
  episode,
  episodeTitle,
}: PlayerPauseOverlayProps) {
  return (
    <motion.div
      aria-hidden={!visible}
      initial={false}
      animate={{
        opacity: visible ? 1 : 0,
        x: visible ? 0 : -12,
      }}
      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
      className="pointer-events-none absolute inset-y-0 left-0 z-10 flex w-full max-w-3xl items-center bg-gradient-to-r from-black/85 via-black/45 to-transparent pr-6 pl-10 sm:pr-12 sm:pl-20"
    >
      <div className="max-w-lg space-y-3">
        <p className="text-xs font-medium tracking-[0.2em] text-zinc-400 uppercase">
          Paused · {mediaType === "tv" ? "Series" : "Movie"}
          {year ? ` · ${year}` : ""}
        </p>

        {logoUrl ? (
          <img
            src={logoUrl}
            alt={title}
            className="max-h-28 w-auto max-w-[340px] object-contain drop-shadow-lg sm:max-h-36 sm:max-w-[460px]"
          />
        ) : (
          <h2 className="text-2xl leading-tight font-bold tracking-[0.005em] text-white drop-shadow-lg sm:text-4xl lg:text-5xl">
            {title}
          </h2>
        )}

        {mediaType === "tv" && season && episode && (
          <p className="text-sm font-medium text-zinc-200 sm:text-base">
            S{season}:E{episode}
            {episodeTitle ? ` — ${episodeTitle}` : ""}
          </p>
        )}

        {overview && (
          <p className="line-clamp-4 text-xs leading-relaxed tracking-[0.01em] text-zinc-200/90 drop-shadow sm:text-sm sm:leading-6">
            {overview}
          </p>
        )}
      </div>
    </motion.div>
  )
}
