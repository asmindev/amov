import { useState } from "react"
import { Link } from "@tanstack/react-router"
import { useTranslation } from "react-i18next"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Icon } from "@/design-system/components/icon"
import { LanguageSwitcher } from "@/shared/components/language-switcher"

export function AppFooter() {
  const { t } = useTranslation()
  const [dmcaOpen, setDmcaOpen] = useState(false)
  const year = new Date().getFullYear()

  return (
    <footer className="border-t border-white/10 bg-[#0d0d0d] px-4 pt-12 pb-24 text-zinc-400 sm:px-6 md:pb-12 lg:px-[4%]">
      <div className="mx-auto max-w-[1440px] space-y-10">
        {/* Top Brand + Controls */}
        <div className="flex flex-col justify-between gap-6 border-b border-white/8 pb-8 sm:flex-row sm:items-center">
          <div className="max-w-md space-y-2">
            <Link
              to="/"
              className="inline-block text-2xl font-black tracking-tighter text-[#e50914]"
            >
              AMOV
            </Link>
            <p className="text-xs leading-relaxed text-zinc-400 sm:text-sm">
              {t("footer.tagline")}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-[4px] border border-white/10 bg-white/[0.03] px-3 py-1.5 text-[11px] font-medium text-zinc-300">
              <Icon name="movie" size={14} className="text-primary" />
              {t("footer.tmdbAttribution")}
            </span>
            <LanguageSwitcher />
          </div>
        </div>

        {/* Navigation & Info Columns */}
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
          <div className="space-y-3">
            <h3 className="text-xs font-semibold tracking-[0.12em] text-zinc-200 uppercase">
              {t("footer.browse")}
            </h3>
            <ul className="space-y-2 text-xs sm:text-sm">
              <li>
                <Link to="/" className="transition-colors hover:text-white">
                  {t("nav.home")}
                </Link>
              </li>
              <li>
                <Link
                  to="/search"
                  search={{ type: "movie" }}
                  className="transition-colors hover:text-white"
                >
                  {t("nav.movies")}
                </Link>
              </li>
              <li>
                <Link
                  to="/search"
                  search={{ type: "tv" }}
                  className="transition-colors hover:text-white"
                >
                  {t("nav.series")}
                </Link>
              </li>
              <li>
                <Link
                  to="/search"
                  search={{ sort: "vote_average.desc" }}
                  className="transition-colors hover:text-white"
                >
                  {t("footer.topRated")}
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="text-xs font-semibold tracking-[0.12em] text-zinc-200 uppercase">
              {t("footer.discover")}
            </h3>
            <ul className="space-y-2 text-xs sm:text-sm">
              <li>
                <Link
                  to="/search"
                  search={{ country: "KR" }}
                  className="transition-colors hover:text-white"
                >
                  {t("footer.koreanCinema")}
                </Link>
              </li>
              <li>
                <Link
                  to="/search"
                  search={{ country: "JP" }}
                  className="transition-colors hover:text-white"
                >
                  {t("footer.japaneseCinema")}
                </Link>
              </li>
              <li>
                <Link
                  to="/search"
                  search={{ country: "ID" }}
                  className="transition-colors hover:text-white"
                >
                  {t("footer.indonesianCinema")}
                </Link>
              </li>
              <li>
                <Link
                  to="/search"
                  search={{}}
                  className="transition-colors hover:text-white"
                >
                  {t("search.browseCatalog")}
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="text-xs font-semibold tracking-[0.12em] text-zinc-200 uppercase">
              {t("footer.features")}
            </h3>
            <ul className="space-y-2 text-xs text-zinc-400 sm:text-sm">
              <li className="flex items-center gap-1.5">
                <Icon name="dns" size={14} className="shrink-0 text-primary" />
                <span>{t("footer.featureMultiSource")}</span>
              </li>
              <li className="flex items-center gap-1.5">
                <Icon
                  name="subtitles"
                  size={14}
                  className="shrink-0 text-primary"
                />
                <span>{t("footer.featureSubtitles")}</span>
              </li>
              <li className="flex items-center gap-1.5">
                <Icon name="hd" size={14} className="shrink-0 text-primary" />
                <span>{t("footer.featureQuality")}</span>
              </li>
              <li className="flex items-center gap-1.5">
                <Icon
                  name="translate"
                  size={14}
                  className="shrink-0 text-primary"
                />
                <span>{t("footer.featureBilingual")}</span>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="text-xs font-semibold tracking-[0.12em] text-zinc-200 uppercase">
              {t("footer.legal")}
            </h3>
            <ul className="space-y-2 text-xs sm:text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => setDmcaOpen(true)}
                  className="cursor-pointer text-left text-zinc-300 transition-colors hover:text-white"
                >
                  {t("footer.dmcaNotice")}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setDmcaOpen(true)}
                  className="cursor-pointer text-left transition-colors hover:text-white"
                >
                  {t("footer.disclaimerTitle")}
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* DMCA & Third-Party Disclaimer Box */}
        <div className="flex flex-col justify-between gap-4 rounded-[6px] border border-white/10 bg-white/[0.025] p-4 sm:flex-row sm:items-center sm:p-5">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-semibold text-zinc-200 sm:text-sm">
              <Icon name="gavel" size={16} className="text-primary" />
              <span>{t("footer.disclaimerTitle")}</span>
            </div>
            <p className="max-w-3xl text-xs leading-relaxed text-zinc-400">
              {t("footer.disclaimerShort")}
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setDmcaOpen(true)}
            className="shrink-0 rounded-[4px] border-white/15 bg-white/5 text-xs font-medium text-zinc-200 hover:bg-white/10 hover:text-white"
          >
            {t("footer.readFullDmca")}
          </Button>
        </div>

        {/* Bottom Copyright */}
        <div className="flex flex-col justify-between gap-2 border-t border-white/8 pt-6 text-xs text-zinc-500 sm:flex-row sm:items-center">
          <p>{t("footer.copyright", { year })}</p>
          <p>{t("footer.notAffiliated")}</p>
        </div>
      </div>

      {/* DMCA Dialog */}
      <Dialog open={dmcaOpen} onOpenChange={setDmcaOpen}>
        <DialogContent className="border-white/12 bg-[#141414] text-zinc-100 sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-lg font-semibold text-white">
              <Icon name="gavel" size={20} className="text-primary" />
              {t("footer.dmcaDialogTitle")}
            </DialogTitle>
            <DialogDescription className="text-xs text-zinc-400">
              {t("footer.dmcaDialogSubtitle")}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 text-xs leading-relaxed text-zinc-300 sm:text-sm">
            <div className="space-y-1">
              <h4 className="font-semibold text-white">
                1. {t("footer.dmcaPoint1Title")}
              </h4>
              <p className="text-zinc-400">{t("footer.dmcaPoint1Body")}</p>
            </div>
            <div className="space-y-1">
              <h4 className="font-semibold text-white">
                2. {t("footer.dmcaPoint2Title")}
              </h4>
              <p className="text-zinc-400">{t("footer.dmcaPoint2Body")}</p>
            </div>
            <div className="space-y-1">
              <h4 className="font-semibold text-white">
                3. {t("footer.dmcaPoint3Title")}
              </h4>
              <p className="text-zinc-400">{t("footer.dmcaPoint3Body")}</p>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </footer>
  )
}
