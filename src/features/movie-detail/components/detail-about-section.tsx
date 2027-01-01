import type { ReactNode } from "react"
import { useTranslation } from "react-i18next"
import type {
  MediaType,
  TmdbCastMember,
  TmdbGenre,
} from "@/domain/types/media.types"

interface DetailAboutSectionProps {
  title: string
  mediaType: MediaType
  directors: string[]
  writers: string[]
  cast: TmdbCastMember[]
  genres: TmdbGenre[]
  studios: string[]
  languages: string[]
  countryLabel: string
  statusLabel: string
  budgetLabel: string | null
  revenueLabel: string | null
  originalTitle: string
  formattedReleaseDate: string
  imdbUrl: string | null
  homepageUrl: string | null
  maturity: string
}

function AboutRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[130px_1fr] items-baseline gap-x-4 sm:grid-cols-[145px_1fr]">
      <dt className="text-zinc-500">{label}</dt>
      <dd className="min-w-0 text-zinc-200">{children}</dd>
    </div>
  )
}

export function DetailAboutSection({
  title,
  mediaType,
  directors,
  writers,
  cast,
  genres,
  studios,
  languages,
  countryLabel,
  statusLabel,
  budgetLabel,
  revenueLabel,
  originalTitle,
  formattedReleaseDate,
  imdbUrl,
  homepageUrl,
  maturity,
}: DetailAboutSectionProps) {
  const { t } = useTranslation()
  return (
    <section className="border-t border-border pt-8 pb-4">
      <h2 className="mb-5 text-xl font-medium tracking-[0.015em] text-white">
        {t("detail.aboutTitle", { title })}
      </h2>
      <div className="grid grid-cols-1 gap-x-12 gap-y-3 text-sm leading-relaxed md:grid-cols-2">
        <dl className="space-y-3">
          {directors.length > 0 && (
            <AboutRow
              label={mediaType === "tv" ? t("detail.creator") : t("detail.director")}
            >
              {directors.join(", ")}
            </AboutRow>
          )}
          {writers.length > 0 && (
            <AboutRow label="Writers">{writers.join(", ")}</AboutRow>
          )}
          {cast.length > 0 && (
            <AboutRow label={t("detail.cast")}>
              {cast.map((c) => c.name).join(", ")}
            </AboutRow>
          )}
          {genres.length > 0 && (
            <AboutRow label={t("detail.genres")}>
              {genres.map((g) => g.name).join(", ")}
            </AboutRow>
          )}
        </dl>

        <dl className="space-y-3">
          {studios.length > 0 && (
            <AboutRow
              label={mediaType === "tv" ? t("detail.networks") : t("detail.studios")}
            >
              {studios.join(", ")}
            </AboutRow>
          )}
          {languages.length > 0 && (
            <AboutRow label={t("detail.languages")}>{languages.join(", ")}</AboutRow>
          )}
          {(statusLabel || countryLabel || formattedReleaseDate) && (
            <AboutRow label={t("detail.status")}>
              {[formattedReleaseDate, statusLabel, countryLabel]
                .filter(Boolean)
                .join(" · ")}
            </AboutRow>
          )}
          {originalTitle && (
            <AboutRow label={t("detail.originalTitle")}>{originalTitle}</AboutRow>
          )}
          {(budgetLabel || revenueLabel) && (
            <AboutRow label="Box Office">
              {[
                budgetLabel ? `${t("detail.budget")} ${budgetLabel}` : null,
                revenueLabel ? `${t("detail.revenue")} ${revenueLabel}` : null,
              ]
                .filter(Boolean)
                .join(" · ")}
            </AboutRow>
          )}
          <AboutRow label="Maturity Rating">
            <span className="mr-2 border border-white/35 px-1.5 py-px text-xs text-zinc-200">
              {maturity}
            </span>
            <span className="text-zinc-300">
              {t("detail.maturityLabel", { maturity })}
            </span>
          </AboutRow>
          {(imdbUrl || homepageUrl) && (
            <AboutRow label="Links">
              <span className="inline-flex flex-wrap items-center gap-3">
                {imdbUrl && (
                  <a
                    href={imdbUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="underline decoration-white/30 underline-offset-4 transition hover:text-white hover:decoration-white"
                  >
                    IMDb
                  </a>
                )}
                {homepageUrl && (
                  <a
                    href={homepageUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="underline decoration-white/30 underline-offset-4 transition hover:text-white hover:decoration-white"
                  >
                    Official Site
                  </a>
                )}
              </span>
            </AboutRow>
          )}
        </dl>
      </div>
    </section>
  )
}
