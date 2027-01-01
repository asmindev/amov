import { motion } from "motion/react"
import { useTranslation } from "react-i18next"
import { formatRating } from "@/core/utils"
import type { MediaType } from "@/domain/types/media.types"

interface PlayerPauseOverlayProps {
  visible: boolean
  title: string
  logoUrl: string | null
  overview: string
  year?: string
  rating?: number
  maturity?: string
  quality?: string
  provider?: string
  genres?: string[]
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
  rating = 0,
  maturity,
  quality,
  provider,
  genres = [],
  mediaType,
  season,
  episode,
  episodeTitle,
}: PlayerPauseOverlayProps) {
  const { t } = useTranslation()
  const hasMetadata =
    rating > 0 ||
    Boolean(year) ||
    Boolean(maturity) ||
    Boolean(quality) ||
    Boolean(provider)

  return (
    <motion.div
      aria-hidden={!visible}
      initial={false}
      animate={{
        opacity: visible ? 1 : 0,
        y: visible ? 0 : 12,
      }}
      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
      className="pointer-events-none absolute inset-0 z-10 flex items-end bg-gradient-to-tr from-black/90 via-black/45 to-transparent pr-6 pb-32 pl-8 sm:pr-12 sm:pb-36 sm:pl-16"
    >
      <div className="max-w-xl space-y-3">
        <p className="text-xs font-medium tracking-[0.18em] text-zinc-400 uppercase">
          {t("player.paused")} · {mediaType === "tv" ? t("common.series") : t("common.movie")}
        </p>

        {logoUrl ? (
          <img
            src={logoUrl}
            alt={title}
            className="max-h-36 w-auto max-w-[380px] object-contain object-left drop-shadow-2xl sm:max-h-48 sm:max-w-[560px]"
          />
        ) : (
          <h2 className="text-3xl leading-tight font-bold tracking-[0.005em] text-white drop-shadow-lg sm:text-5xl lg:text-6xl">
            {title}
          </h2>
        )}

        {mediaType === "tv" && season && episode && (
          <p className="text-sm font-semibold text-zinc-100 sm:text-base">
            S{season}:E{episode}
            {episodeTitle ? ` — ${episodeTitle}` : ""}
          </p>
        )}

        {hasMetadata && (
          <div className="flex flex-wrap items-center gap-2.5 text-xs font-medium text-zinc-200 sm:text-sm">
            {rating > 0 && (
              <span className="inline-flex items-center gap-1 font-semibold text-white">
                <span className="text-yellow-400">★</span>
                {formatRating(rating)}
              </span>
            )}
            {year && <span className="text-zinc-300">{year}</span>}
            {maturity && (
              <span className="border border-white/40 px-1.5 py-px text-[11px] tracking-[0.03em] text-zinc-200">
                {maturity}
              </span>
            )}
            {quality && (
              <span className="rounded-[2px] border border-white/30 bg-white/10 px-1.5 py-px text-[11px] font-semibold tracking-wide text-zinc-100">
                {quality}
              </span>
            )}
            {provider && (
              <span className="rounded-[2px] bg-white/10 px-2 py-px text-[11px] font-medium text-zinc-200 capitalize">
                {provider}
              </span>
            )}
          </div>
        )}

        {overview && (
          <p className="line-clamp-3 text-xs leading-relaxed tracking-[0.01em] text-zinc-200/90 drop-shadow sm:line-clamp-4 sm:text-sm sm:leading-6">
            {overview}
          </p>
        )}

        {genres.length > 0 && (
          <p className="text-xs font-medium text-zinc-300/90 sm:text-sm">
            {genres.slice(0, 4).join(" · ")}
          </p>
        )}
      </div>
    </motion.div>
  )
}
