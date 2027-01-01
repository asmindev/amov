import { useEffect, useState } from "react"
import { Link, useLocation } from "@tanstack/react-router"
import { cn } from "@/core/utils"
import { Icon } from "@/design-system/components/icon"
import { useAuthStore } from "@/state/auth.store"

interface TopNavbarProps {
  onOpenSearch: () => void
}

const NAV_LINKS = [
  { to: "/", label: "Home", icon: "home" },
  { to: "/discover", label: "Discover", icon: "explore" },
  { to: "/watchlist", label: "My List", icon: "bookmark" },
] as const

export function TopNavbar({ onOpenSearch }: TopNavbarProps) {
  const [scrolled, setScrolled] = useState(false)
  const location = useLocation()
  const user = useAuthStore((s) => s.user)
  const setAuthModalOpen = useAuthStore((s) => s.setAuthModalOpen)
  const signOut = useAuthStore((s) => s.signOut)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-[var(--ds-z-nav)] transition-all duration-300",
        scrolled
          ? "border-b border-white/[0.08] bg-[var(--ds-surface-glass)] backdrop-blur-xl"
          : "bg-gradient-to-b from-black/85 via-black/45 to-transparent"
      )}
    >
      <div className="mx-auto flex h-16 max-w-[1600px] items-center justify-between px-4 sm:px-6 lg:px-10">
        <div className="flex items-center gap-8">
          <Link
            to="/"
            className="flex items-center gap-2 font-heading text-xl font-extrabold tracking-tight text-white"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-md bg-[#e50914] text-sm font-black text-white shadow-lg shadow-[#e50914]/30">
              A
            </span>
            <span>amov</span>
          </Link>

          <nav className="hidden items-center gap-1 md:flex">
            {NAV_LINKS.map((item) => {
              const active =
                item.to === "/"
                  ? location.pathname === "/"
                  : location.pathname.startsWith(item.to)
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-medium transition-colors",
                    active
                      ? "bg-white/10 text-white"
                      : "text-zinc-400 hover:bg-white/[0.06] hover:text-white"
                  )}
                >
                  <Icon name={item.icon} filled={active} size={18} />
                  {item.label}
                </Link>
              )
            })}
          </nav>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onOpenSearch}
            className="inline-flex h-9 items-center gap-2 rounded-full border border-white/10 bg-white/[0.06] px-3.5 text-sm text-zinc-300 transition hover:border-white/25 hover:bg-white/10 hover:text-white"
          >
            <Icon name="search" size={18} />
            <span className="hidden sm:inline">Search</span>
            <kbd className="hidden rounded bg-white/10 px-1.5 py-0.5 text-[10px] font-semibold text-zinc-400 lg:inline">
              ⌘K
            </kbd>
          </button>

          {user ? (
            <button
              type="button"
              onClick={() => void signOut()}
              title={user.email ?? "Account"}
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.06] px-3 text-xs font-medium text-zinc-200 transition hover:border-white/25 hover:bg-white/10"
            >
              <Icon name="account_circle" size={18} />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setAuthModalOpen(true, "signin")}
              className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#e50914] px-4 text-xs font-semibold text-white transition hover:bg-[#f6121d]"
            >
              <Icon name="login" size={16} />
              Sign In
            </button>
          )}
        </div>
      </div>
    </header>
  )
}
