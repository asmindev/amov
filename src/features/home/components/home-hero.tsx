import { Link } from "@tanstack/react-router"
import { useTranslation } from "react-i18next"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Icon } from "@/design-system/components/icon"
import { getTmdbImageUrl } from "@/domain/helpers/tmdb-image"
import type { MediaType, NormalizedMedia } from "@/domain/types/media.types"

interface HomeHeroProps {
  activeHero: NormalizedMedia | undefined
  heroLogoUrl: string | null
  isSaved: boolean
  onToggleWatchlist: (entry: {
    id: string
    type: MediaType
    title: string
    posterPath: string | null
  }) => void
}

export function HomeHero({
  activeHero,
  heroLogoUrl,
  isSaved,
  onToggleWatchlist,
}: HomeHeroProps) {
  const { t } = useTranslation()
  const heroBackdrop = activeHero
    ? getTmdbImageUrl(activeHero.backdropPath, "original")
    : null
  const heroPoster = activeHero
    ? getTmdbImageUrl(activeHero.posterPath || activeHero.backdropPath, "w780")
    : null

  return (
    <>
      {/* ── DESKTOP HERO BILLBOARD ── */}
      <section className="relative hidden h-[82vh] max-h-[840px] min-h-[560px] w-full overflow-hidden bg-black md:block">
        {heroBackdrop && (
          <img
            key={activeHero?.id}
            src={heroBackdrop}
            alt={activeHero?.title ?? ""}
            className="h-full w-full object-cover object-center transition-opacity duration-700"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-r from-[#141414]/90 via-[#141414]/40 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#141414] via-transparent to-black/35" />

        {activeHero && (
          <div className="absolute inset-x-0 bottom-[18%] px-6 lg:px-[4%]">
            <div className="max-w-[560px] space-y-5">
              <div className="flex items-center gap-2 text-xs font-medium tracking-[0.18em] text-zinc-200 uppercase">
                <span className="inline-flex h-5 w-5 items-center justify-center rounded-[2px] bg-[#e50914] text-[11px] font-black text-white">
                  A
                </span>
                <span>{activeHero.mediaType === "tv" ? "Series" : "Film"}</span>
              </div>

              {heroLogoUrl ? (
                <img
                  src={heroLogoUrl}
                  alt={activeHero.title}
                  className="max-h-32 w-auto max-w-[400px] object-contain drop-shadow-lg lg:max-h-44 lg:max-w-[520px]"
                />
              ) : (
                <h1 className="text-4xl leading-[1.12] font-bold tracking-[0.005em] text-white drop-shadow-lg lg:text-6xl">
                  {activeHero.title}
                </h1>
              )}

              {activeHero.overview && (
                <p className="line-clamp-3 text-sm leading-7 tracking-[0.01em] text-zinc-100/95 drop-shadow lg:text-base">
                  {activeHero.overview}
                </p>
              )}

              <div className="flex items-center gap-3 pt-1">
                <Link
                  to="/watch/$mediaType/$id"
                  params={{
                    mediaType: activeHero.mediaType,
                    id: String(activeHero.id),
                  }}
                  search={{}}
                  className="inline-flex h-11 items-center gap-2 rounded-[4px] bg-white px-6 text-base font-bold text-black transition hover:bg-white/80"
                >
                  <Icon name="play_arrow" filled size={26} />
                  {t("common.play")}
                </Link>

                <Link
                  to="/movie/$movieId"
                  params={{ movieId: String(activeHero.id) }}
                  search={{ type: activeHero.mediaType }}
                  className="inline-flex h-11 items-center gap-2 rounded-[4px] bg-[#6d6d6e]/70 px-6 text-base font-bold text-white backdrop-blur-sm transition hover:bg-[#6d6d6e]/50"
                >
                  <Icon name="info" size={22} />
                  {t("common.moreInfo")}
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* Iconic Netflix Right-Edge Maturity Rating Pill */}
        {activeHero && (
          <div className="absolute right-0 bottom-[22%] border-l-3 border-white/80 bg-[#333333]/65 py-1.5 pr-8 pl-3 text-sm font-semibold text-white backdrop-blur-sm">
            13+
          </div>
        )}
      </section>

      {/* ── MOBILE HERO CARD (Netflix Mobile App Pattern) ── */}
      <section className="px-4 pt-20 pb-6 md:hidden">
        {activeHero ? (
          <div className="relative mx-auto max-w-sm overflow-hidden rounded-xl border border-white/15 bg-card shadow-2xl">
            <Link
              to="/movie/$movieId"
              params={{ movieId: String(activeHero.id) }}
              search={{ type: activeHero.mediaType }}
              className="block aspect-[3/4] w-full"
            >
              {heroPoster && (
                <img
                  src={heroPoster}
                  alt={activeHero.title}
                  className="h-full w-full object-cover"
                />
              )}
            </Link>
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/95 via-black/25 to-transparent" />

            <div className="absolute inset-x-0 bottom-0 p-5 text-center">
              {heroLogoUrl ? (
                <img
                  src={heroLogoUrl}
                  alt={activeHero.title}
                  className="mx-auto max-h-16 w-auto max-w-[260px] object-contain drop-shadow-lg"
                />
              ) : (
                <h1 className="text-xl leading-snug font-bold tracking-[0.01em] text-white">
                  {activeHero.title}
                </h1>
              )}
              <p className="mt-1.5 text-xs tracking-[0.02em] text-zinc-300">
                {activeHero.mediaType === "tv" ? t("common.series") : t("common.movie")}
                {activeHero.year ? ` · ${activeHero.year}` : ""}
                {activeHero.rating > 0 && (
                  <>
                    {" · "}
                    <span className="text-yellow-400">★</span>{" "}
                    {activeHero.rating.toFixed(1)}
                  </>
                )}
              </p>

              <div className="mt-3.5 grid grid-cols-2 gap-2.5">
                <Link
                  to="/watch/$mediaType/$id"
                  params={{
                    mediaType: activeHero.mediaType,
                    id: String(activeHero.id),
                  }}
                  search={{}}
                  className="inline-flex h-10 items-center justify-center gap-1.5 rounded-[4px] bg-white text-sm font-bold text-black"
                >
                  <Icon name="play_arrow" filled size={22} />
                  {t("common.play")}
                </Link>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() =>
                    onToggleWatchlist({
                      id: String(activeHero.id),
                      type: activeHero.mediaType,
                      title: activeHero.title,
                      posterPath: activeHero.posterPath,
                    })
                  }
                  className="h-10 rounded-[4px] bg-secondary/90 text-sm font-medium text-foreground"
                >
                  <Icon name={isSaved ? "check" : "add"} size={20} />
                  My List
                </Button>
              </div>
            </div>
          </div>
        ) : (
          <Skeleton className="mx-auto aspect-[3/4] max-w-sm rounded-xl bg-secondary" />
        )}
      </section>
    </>
  )
}
