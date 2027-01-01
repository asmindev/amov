import { Link, useLocation } from "@tanstack/react-router"
import { cn } from "@/core/utils"
import { Icon } from "@/design-system/components/icon"

interface MobileBottomNavProps {
  onOpenSearch: () => void
}

export function MobileBottomNav({ onOpenSearch }: MobileBottomNavProps) {
  const location = useLocation()

  const items = [
    { to: "/", label: "Home", icon: "home" },
    { to: "/discover", label: "Discover", icon: "explore" },
    { to: "/watchlist", label: "My List", icon: "bookmark" },
  ] as const

  return (
    <nav className="fixed inset-x-0 bottom-0 z-[var(--ds-z-nav)] border-t border-white/[0.08] bg-[var(--ds-surface-glass)] px-2 py-1.5 backdrop-blur-xl md:hidden">
      <div className="mx-auto flex max-w-md items-center justify-around">
        {items.map((item) => {
          const active =
            item.to === "/"
              ? location.pathname === "/"
              : location.pathname.startsWith(item.to)
          return (
            <Link
              key={item.to}
              to={item.to}
              className={cn(
                "flex flex-col items-center gap-0.5 rounded-lg px-3 py-1 text-[11px] font-medium transition-colors",
                active ? "text-white" : "text-zinc-400"
              )}
            >
              <Icon name={item.icon} filled={active} size={22} />
              <span>{item.label}</span>
            </Link>
          )
        })}
        <button
          type="button"
          onClick={onOpenSearch}
          className="flex flex-col items-center gap-0.5 rounded-lg px-3 py-1 text-[11px] font-medium text-zinc-400 transition-colors hover:text-white"
        >
          <Icon name="search" size={22} />
          <span>Search</span>
        </button>
      </div>
    </nav>
  )
}
