import { useEffect, useState } from "react"
import { Link, useLocation, useNavigate } from "@tanstack/react-router"
import { SearchModal } from "@/components/search/search-modal"
import { useAuthStore } from "@/stores/auth-store"
import { loadAllProgress } from "@/hooks/use-watch-progress"
import {
  fetchWatchHistory,
  upsertWatchHistory,
  mergeWatchHistory,
} from "@/api/watch-history.api"

type NavLinkItem = {
  label: string
  to: "/" | "/discover" | "/watchlist"
  search?: Record<string, string>
  match: (pathname: string, searchStr: string) => boolean
}

const navLinks: NavLinkItem[] = [
  {
    to: "/",
    label: "Home",
    match: (pathname) => pathname === "/",
  },
  {
    to: "/discover",
    label: "TV Shows",
    search: { type: "tv" },
    match: (pathname, searchStr) =>
      pathname.startsWith("/discover") && searchStr.includes("type=tv"),
  },
  {
    to: "/discover",
    label: "Movies",
    search: { type: "movie" },
    match: (pathname, searchStr) =>
      pathname.startsWith("/discover") && searchStr.includes("type=movie"),
  },
  {
    to: "/discover",
    label: "New & Popular",
    search: { sortBy: "popularity.desc" },
    match: (pathname, searchStr) =>
      pathname.startsWith("/discover") &&
      !searchStr.includes("type=tv") &&
      !searchStr.includes("type=movie"),
  },
  {
    to: "/watchlist",
    label: "My List",
    match: (pathname) => pathname.startsWith("/watchlist"),
  },
]

export function Navbar() {
  const { pathname, searchStr } = useLocation()
  const navigate = useNavigate()
  const [scrolled, setScrolled] = useState(false)
  const [isSearchOpen, setIsSearchOpen] = useState(false)
  const [searchExpanded, setSearchExpanded] = useState(false)
  const [inlineQuery, setInlineQuery] = useState("")
  const { user, role, signOut, setAuthModalOpen, syncEnabled, setSyncEnabled } =
    useAuthStore()
  const [syncing, setSyncing] = useState(false)

  const handleSyncToCloud = async () => {
    if (syncing || !user) return
    setSyncing(true)
    try {
      const localEntries = Object.values(loadAllProgress())
      const cloudEntries = await fetchWatchHistory(user.id)
      const merged = mergeWatchHistory(localEntries, cloudEntries)
      const ok = await upsertWatchHistory(user.id, merged)
      if (ok) {
        setSyncEnabled(true)
      }
    } finally {
      setSyncing(false)
    }
  }

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault()
        setIsSearchOpen((prev) => !prev)
      }
    }
    window.addEventListener("keydown", handler)
    return () => window.removeEventListener("keydown", handler)
  }, [])

  const isTransparentMode = pathname === "/" || pathname.startsWith("/movie/")

  const handleInlineSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const q = inlineQuery.trim()
    if (!q) {
      setIsSearchOpen(true)
      return
    }
    setSearchExpanded(false)
    void navigate({ to: "/discover", search: { query: q } })
  }

  return (
    <>
      <nav
        className={`fixed top-0 z-50 w-full transition-colors duration-300 ${
          scrolled || !isTransparentMode
            ? "border-b border-white/5 bg-[#141414]/95 backdrop-blur-md"
            : "bg-linear-to-b from-black/85 via-black/45 to-transparent"
        }`}
      >
        <div className="flex h-16 w-full items-center justify-between px-4 md:px-12">
          <div className="flex items-center gap-7">
            <Link
              to="/"
              className="font-heading text-2xl font-black tracking-tighter text-primary transition-opacity hover:opacity-90 md:text-3xl"
            >
              AMOV
            </Link>
            <div className="hidden items-center gap-1 md:flex">
              {navLinks.map((link) => {
                const isActive = link.match(pathname, searchStr)

                return (
                  <Link
                    key={link.label}
                    to={link.to}
                    search={link.search}
                    className={`rounded px-2.5 py-1.5 text-sm transition-colors ${
                      isActive
                        ? "font-bold text-white"
                        : "font-medium text-neutral-300 hover:text-white"
                    }`}
                  >
                    {link.label}
                  </Link>
                )
              })}
              {role === "admin" && (
                <Link
                  to="/admin"
                  className={`rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${
                    pathname.startsWith("/admin")
                      ? "font-bold text-red-500"
                      : scrolled || !isTransparentMode
                        ? "text-red-400/90 hover:text-red-400"
                        : "text-red-400 hover:text-white"
                  }`}
                >
                  Admin Analytics
                </Link>
              )}
            </div>
          </div>
          <div className="flex items-center gap-3 md:gap-5">
            {searchExpanded ? (
              <form
                onSubmit={handleInlineSearchSubmit}
                className="hidden items-center gap-2 border border-white/60 bg-black/80 px-2.5 py-1 md:flex"
              >
                <span className="material-symbols-outlined !text-[18px] text-white">
                  search
                </span>
                <input
                  type="text"
                  autoFocus
                  value={inlineQuery}
                  onChange={(e) => setInlineQuery(e.target.value)}
                  onBlur={() => {
                    if (!inlineQuery.trim()) setSearchExpanded(false)
                  }}
                  placeholder="Titles, people, genres"
                  className="w-44 bg-transparent text-xs text-white placeholder:text-neutral-400 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => {
                    setInlineQuery("")
                    setSearchExpanded(false)
                  }}
                  className="text-neutral-400 hover:text-white"
                  aria-label="Close search"
                >
                  <span className="material-symbols-outlined !text-[16px]">
                    close
                  </span>
                </button>
              </form>
            ) : (
              <button
                type="button"
                onClick={() => setSearchExpanded(true)}
                className="hidden text-white/85 transition-colors hover:text-white md:inline-flex"
                aria-label="Search"
                title="Search (⌘K)"
              >
                <span className="material-symbols-outlined !text-[22px]">
                  search
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setIsSearchOpen(true)}
              className="text-white/85 transition-colors hover:text-white md:hidden"
              aria-label="Search"
            >
              <span className="material-symbols-outlined !text-[22px]">
                search
              </span>
            </button>

            {/* Auth Controls */}
            {user ? (
              <div className="flex items-center gap-2">
                {role === "admin" && (
                  <span className="rounded-md bg-red-600/20 px-2 py-0.5 text-[10px] font-black tracking-wider text-red-500 uppercase ring-1 ring-red-500/30">
                    ADMIN
                  </span>
                )}
                <div
                  title={user.email ?? "User"}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-red-600/90 text-xs font-black text-white uppercase ring-2 ring-white/10"
                >
                  {user.email?.[0] ?? "U"}
                </div>
                <button
                  type="button"
                  onClick={handleSyncToCloud}
                  disabled={syncing}
                  className={`text-xs font-semibold transition-colors ${
                    syncEnabled
                      ? "text-green-400"
                      : scrolled || !isTransparentMode
                        ? "text-muted-foreground hover:text-foreground"
                        : "text-white/70 hover:text-white"
                  }`}
                >
                  {syncing
                    ? "Syncing..."
                    : syncEnabled
                      ? "Synced ✓"
                      : "Sync to Cloud"}
                </button>
                <button
                  type="button"
                  onClick={() => void signOut()}
                  className={`text-xs font-semibold transition-colors ${
                    scrolled || !isTransparentMode
                      ? "text-muted-foreground hover:text-foreground"
                      : "text-white/70 hover:text-white"
                  }`}
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setAuthModalOpen(true, "signin")}
                className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-bold text-white transition-all hover:bg-red-500 active:scale-95"
              >
                Sign In
              </button>
            )}
          </div>
        </div>

        {/* Mobile Quick-Filter Chips on Home */}
        {pathname === "/" && (
          <div className="flex items-center gap-2 px-4 pb-3 md:hidden">
            <Link
              to="/discover"
              search={{ type: "tv" }}
              className="rounded-full border border-white/25 bg-black/35 px-3.5 py-1 text-xs font-medium text-white backdrop-blur-sm transition hover:bg-white/15"
            >
              TV Shows
            </Link>
            <Link
              to="/discover"
              search={{ type: "movie" }}
              className="rounded-full border border-white/25 bg-black/35 px-3.5 py-1 text-xs font-medium text-white backdrop-blur-sm transition hover:bg-white/15"
            >
              Movies
            </Link>
            <Link
              to="/discover"
              className="inline-flex items-center gap-1 rounded-full border border-white/25 bg-black/35 px-3.5 py-1 text-xs font-medium text-white backdrop-blur-sm transition hover:bg-white/15"
            >
              Categories
              <span className="material-symbols-outlined !text-[14px]">
                expand_more
              </span>
            </Link>
          </div>
        )}
      </nav>

      <SearchModal open={isSearchOpen} onOpenChange={setIsSearchOpen} />
    </>
  )
}
