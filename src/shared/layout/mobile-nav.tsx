import { Link, useLocation } from "@tanstack/react-router"
import { useTranslation } from "react-i18next"
import { cn } from "@/core/utils"
import { Icon } from "@/design-system/components/icon"

export function MobileBottomNav() {
  const { t } = useTranslation()
  const location = useLocation()

  const tabs = [
    { id: "home", to: "/", label: t("nav.home"), icon: "home", search: {} },
    { id: "search", to: "/search", label: t("nav.search"), icon: "search", search: {} },
    { id: "movies", to: "/search", label: t("nav.movies"), icon: "movie", search: { type: "movie" as const } },
  ] as const

  return (
    <nav
      aria-label="Mobile Navigation"
      className="fixed inset-x-0 bottom-0 z-[var(--nf-z-nav)] border-t border-white/[0.08] bg-[#121212]/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden"
    >
      <div className="mx-auto flex h-14 max-w-md items-center justify-around px-4">
        {tabs.map((tab) => {
          const isSearchMovie = tab.id === "movies"
          const active = isSearchMovie
            ? location.pathname === "/search" &&
              location.searchStr.includes("type=movie")
            : tab.to === "/"
              ? location.pathname === "/"
              : location.pathname === "/search" &&
                !location.searchStr.includes("type=movie")

          return (
            <Link
              key={tab.id}
              to={tab.to}
              search={tab.search}
              className={cn(
                "flex min-w-[64px] flex-col items-center justify-center gap-0.5 py-1 transition-colors",
                active ? "text-white" : "text-[#808080]"
              )}
            >
              <Icon name={tab.icon} filled={active} size={22} />
              <span className="text-[10px] font-medium tracking-wide">
                {tab.label}
              </span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
