import { Link } from "@tanstack/react-router"
import { useTranslation } from "react-i18next"
import { Button } from "@/components/ui/button"
import { cn, formatRating, formatRuntime, formatYear } from "@/core/utils"
import { Icon } from "@/design-system/components/icon"
import type { MediaType, TmdbMediaDetail } from "@/domain/types/media.types"

interface DetailHeroProps {
  detail: TmdbMediaDetail
  mediaType: MediaType
  title: string
  releaseDate: string
  backdropUrl: string | null
  posterUrl: string | null
  logoUrl: string | null
  runtime: number | null
  seasonCount: number
  selectedSeason: number
  matchPct: number
  maturity: string
  hasTrailer: boolean
  isSaved: boolean
  liked: boolean
  onToggleWatchlist: () => void
  onToggleLike: () => void
  onOpenTrailer: () => void
}

export function DetailHero({
  detail,
  mediaType,
  title,
  releaseDate,
  backdropUrl,
  posterUrl,
  logoUrl,
  runtime,
  seasonCount,
  selectedSeason,
  matchPct,
  maturity,
  hasTrailer,
  isSaved,
  liked,
  onToggleWatchlist,
  onToggleLike,
  onOpenTrailer,
}: DetailHeroProps) {
  const { t } = useTranslation()
  return (
    <>
      {/* ── DESKTOP CINEMATIC FULL-BLEED HERO ── */}
      <section className="relative hidden min-h-[72vh] w-full overflow-hidden md:block lg:min-h-[80vh]">
        {backdropUrl && (
          <img
            src={backdropUrl}
            alt={title}
            className="absolute inset-0 h-full w-full object-cover object-center"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-r from-[#141414] via-[#141414]/65 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#141414] via-[#141414]/20 to-black/35" />

        <div className="relative z-10 mx-auto flex min-h-[72vh] w-full max-w-[1440px] flex-col justify-end px-4 pb-14 sm:px-6 lg:min-h-[80vh] lg:px-[4%] lg:pb-16">
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-xs font-medium tracking-[0.2em] text-zinc-200 uppercase">
              <span className="inline-flex h-5 w-5 items-center justify-center rounded-[2px] bg-[#e50914] text-[11px] font-black text-white">
                A
              </span>
              <span>{mediaType === "tv" ? t("common.series") : t("common.film")}</span>
            </div>

            {logoUrl ? (
              <img
                src={logoUrl}
                alt={title}
                className="max-h-32 w-auto max-w-[400px] object-contain drop-shadow-lg lg:max-h-44 lg:max-w-[520px]"
              />
            ) : (
              <h1 className="text-4xl leading-[1.1] font-bold tracking-[0.005em] text-white drop-shadow-lg lg:text-6xl">
                {title}
              </h1>
            )}

            <div className="flex flex-wrap items-center gap-2.5 text-sm font-medium tracking-[0.01em]">
              <span className="text-[#46d369]">{matchPct}% {t("common.match")}</span>
              {releaseDate && (
                <span className="text-zinc-200">{formatYear(releaseDate)}</span>
              )}
              <span className="border border-white/40 px-1.5 py-px text-xs tracking-[0.03em] text-zinc-200">
                {maturity}
              </span>
              {mediaType === "tv" && seasonCount > 0 ? (
                <span className="text-zinc-200">
                  {seasonCount} {seasonCount === 1 ? t("common.season") : t("common.seasons")}
                </span>
              ) : (
                runtime && (
                  <span className="text-zinc-200">{formatRuntime(runtime)}</span>
                )
              )}
              {detail.vote_average > 0 && (
                <span className="inline-flex items-center gap-1 text-zinc-200">
                  <span className="text-yellow-400">★</span>{" "}
                  {formatRating(detail.vote_average)}
                </span>
              )}
            </div>

            {detail.overview && (
              <p className="line-clamp-3 max-w-xl text-sm leading-7 tracking-[0.01em] text-zinc-100/95 drop-shadow lg:text-base">
                {detail.overview}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                to="/watch/$mediaType/$id"
                params={{ mediaType, id: String(detail.id) }}
                search={mediaType === "tv" ? { s: selectedSeason, e: 1 } : {}}
                className="inline-flex h-11 items-center gap-2 rounded-[4px] bg-white px-7 text-base font-bold text-black transition hover:bg-white/85"
              >
                <Icon name="play_arrow" filled size={26} />
                {t("common.play")}
              </Link>

              {hasTrailer && (
                <Button
                  type="button"
                  variant="secondary"
                  onClick={onOpenTrailer}
                  className="h-11 rounded-[4px] bg-secondary/80 px-6 text-base font-medium text-foreground backdrop-blur-sm hover:bg-secondary/60"
                >
                  <Icon name="smart_display" size={22} />
                  {t("common.trailer")}
                </Button>
              )}

              <Button
                type="button"
                variant="outline"
                size="icon"
                aria-label={isSaved ? "Remove from My List" : "Add to My List"}
                onClick={onToggleWatchlist}
                className="h-11 w-11 rounded-full border-2 border-muted-foreground bg-background/45 text-foreground hover:border-foreground hover:bg-background/65"
              >
                <Icon name={isSaved ? "check" : "add"} size={22} />
              </Button>

              <Button
                type="button"
                variant="outline"
                size="icon"
                aria-label="Like"
                onClick={onToggleLike}
                className={cn(
                  "h-11 w-11 rounded-full border-2 text-foreground",
                  liked
                    ? "border-foreground bg-foreground/20"
                    : "border-muted-foreground bg-background/45 hover:border-foreground hover:bg-background/65"
                )}
              >
                <Icon name="thumb_up" filled={liked} size={19} />
              </Button>
            </div>
          </div>
        </div>

        {/* Iconic Netflix Right-Edge Maturity Rating Pill */}
        <div className="absolute right-0 bottom-16 z-10 border-l-3 border-white/80 bg-[#333333]/65 py-1.5 pr-8 pl-3 text-sm font-medium text-white backdrop-blur-sm">
          {maturity}
        </div>
      </section>

      {/* ── MOBILE HERO ── */}
      <section className="md:hidden">
        <div className="relative aspect-[3/4] w-full bg-black">
          {posterUrl && (
            <img
              src={posterUrl}
              alt={title}
              className="h-full w-full object-cover"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#141414] via-[#141414]/35 to-black/30" />
          <div className="absolute inset-x-0 bottom-0 space-y-2.5 px-4 pb-4">
            <div className="flex items-center gap-1.5 text-[11px] font-medium tracking-[0.18em] text-zinc-200 uppercase">
              <span className="inline-flex h-4 w-4 items-center justify-center rounded-[2px] bg-[#e50914] text-[10px] font-black text-white">
                A
              </span>
              <span>{mediaType === "tv" ? t("common.series") : t("common.film")}</span>
            </div>
            {logoUrl ? (
              <img
                src={logoUrl}
                alt={title}
                className="max-h-20 w-auto max-w-[280px] object-contain drop-shadow-lg"
              />
            ) : (
              <h1 className="text-2xl leading-tight font-bold tracking-[0.005em] text-white">
                {title}
              </h1>
            )}
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium">
              <span className="text-[#46d369]">{matchPct}% {t("common.match")}</span>
              {releaseDate && (
                <span className="text-zinc-300">{formatYear(releaseDate)}</span>
              )}
              <span className="border border-zinc-600 px-1.5 py-px text-[10px] text-zinc-200">
                {maturity}
              </span>
              {runtime && (
                <span className="text-zinc-300">{formatRuntime(runtime)}</span>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-2.5 px-4 pt-2 pb-5">
          <Link
            to="/watch/$mediaType/$id"
            params={{ mediaType, id: String(detail.id) }}
            search={mediaType === "tv" ? { s: selectedSeason, e: 1 } : {}}
            className="flex h-11 w-full items-center justify-center gap-2 rounded-[4px] bg-white text-sm font-bold text-black"
          >
            <Icon name="play_arrow" filled size={24} />
            {t("common.play")}
          </Link>

          <div className="grid grid-cols-2 gap-2.5">
            <Button
              type="button"
              variant="secondary"
              onClick={onToggleWatchlist}
              className="h-10 rounded-[4px] bg-secondary text-sm font-medium text-foreground"
            >
              <Icon name={isSaved ? "check" : "add"} size={20} />
              {isSaved ? t("detail.inWatchlist") : t("detail.addToWatchlist")}
            </Button>

            {hasTrailer ? (
              <Button
                type="button"
                variant="secondary"
                onClick={onOpenTrailer}
                className="h-10 rounded-[4px] bg-secondary text-sm font-medium text-foreground"
              >
                <Icon name="smart_display" size={20} />
                {t("common.trailer")}
              </Button>
            ) : (
              <Button
                type="button"
                variant="secondary"
                onClick={onToggleLike}
                className="h-10 rounded-[4px] bg-secondary text-sm font-medium text-foreground"
              >
                <Icon name="thumb_up" filled={liked} size={18} />
                {liked ? "Liked" : "Rate"}
              </Button>
            )}
          </div>
        </div>
      </section>
    </>
  )
}
