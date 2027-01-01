import { Link, useLocation } from "@tanstack/react-router"
import { cn } from "@/core/utils"
import { Icon } from "@/design-system/components/icon"

export function MobileBottomNav() {
  const location = useLocation()

  const tabs = [
    { to: "/", label: "Home", icon: "home", search: {} },
    { to: "/search", label: "Search", icon: "search", search: {} },
    { to: "/search", label: "Movies", icon: "movie", search: { type: "movie" as const } },
  ] as const

  return (
    <nav
      aria-label="Mobile Navigation"
      className="fixed inset-x-0 bottom-0 z-[var(--nf-z-nav)] border-t border-white/[0.08] bg-[#121212]/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden"
    >
      <div className="mx-auto flex h-14 max-w-md items-center justify-around px-4">
        {tabs.map((tab) => {
          const isSearchMovie = tab.label === "Movies"
          const active = isSearchMovie
            ? location.pathname === "/search" &&
              location.searchStr.includes("type=movie")
            : tab.to === "/"
              ? location.pathname === "/"
              : location.pathname === "/search" &&
                !location.searchStr.includes("type=movie")

          return (
            <Link
              key={tab.label}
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
