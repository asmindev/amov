import { useEffect, useRef, useState } from "react"
import { Link, useLocation, useNavigate } from "@tanstack/react-router"
import { cn } from "@/core/utils"
import { Icon } from "@/design-system/components/icon"
import { useAuthStore } from "@/state/auth.store"

export function TopNavbar() {
  const [scrolled, setScrolled] = useState(false)
  const [searchExpanded, setSearchExpanded] = useState(false)
  const [searchText, setSearchText] = useState("")
  const inputRef = useRef<HTMLInputElement | null>(null)
  const location = useLocation()
  const navigate = useNavigate()

  const user = useAuthStore((s) => s.user)
  const setAuthModalOpen = useAuthStore((s) => s.setAuthModalOpen)
  const signOut = useAuthStore((s) => s.signOut)

  const isSearchOpen = searchExpanded || location.pathname === "/search"

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  const handleSearchChange = (value: string) => {
    setSearchText(value)
    void navigate({
      to: "/search",
      search: value.trim() ? { q: value } : {},
      replace: location.pathname === "/search",
    })
  }

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-[var(--nf-z-nav)] transition-colors duration-300",
        scrolled || location.pathname !== "/"
          ? "bg-[#141414]"
          : "bg-gradient-to-b from-black/80 via-black/40 to-transparent"
      )}
    >
      <div className="flex h-[68px] items-center justify-between px-4 sm:px-6 lg:px-[4%]">
        {/* Left: Brand + Primary Links */}
        <div className="flex items-center gap-7">
          <Link
            to="/"
            className="flex items-center gap-1.5 text-2xl font-black tracking-tighter text-[#e50914]"
          >
            AMOV
          </Link>

          <nav className="hidden items-center gap-5 md:flex">
            <Link
              to="/"
              className={cn(
                "text-sm transition-colors",
                location.pathname === "/"
                  ? "font-semibold text-white"
                  : "text-[#e5e5e5] hover:text-[#b3b3b3]"
              )}
            >
              Home
            </Link>
            <Link
              to="/search"
              search={{ type: "tv" }}
              className="text-sm text-[#e5e5e5] transition-colors hover:text-[#b3b3b3]"
            >
              TV Shows
            </Link>
            <Link
              to="/search"
              search={{ type: "movie" }}
              className="text-sm text-[#e5e5e5] transition-colors hover:text-[#b3b3b3]"
            >
              Movies
            </Link>
          </nav>
        </div>

        {/* Right: Inline Expandable Search + Profile */}
        <div className="flex items-center gap-4">
          <div
            className={cn(
              "hidden items-center transition-all duration-200 md:flex",
              isSearchOpen
                ? "w-64 border border-white/85 bg-black/85 px-2.5 py-1.5"
                : "w-9 justify-center border border-transparent"
            )}
          >
            <button
              type="button"
              aria-label="Search"
              onClick={() => {
                setSearchExpanded(true)
                setTimeout(() => inputRef.current?.focus(), 50)
              }}
              className="flex items-center justify-center text-white"
            >
              <Icon name="search" size={22} />
            </button>
            {isSearchOpen && (
              <>
                <input
                  ref={inputRef}
                  value={searchText}
                  onChange={(e) => handleSearchChange(e.target.value)}
                  onBlur={() => {
                    if (!searchText && location.pathname !== "/search") {
                      setSearchExpanded(false)
                    }
                  }}
                  placeholder="Titles, people, genres"
                  className="ml-2 w-full bg-transparent text-xs text-white placeholder-zinc-400 outline-none"
                />
                {searchText && (
                  <button
                    type="button"
                    aria-label="Clear search"
                    onClick={() => handleSearchChange("")}
                    className="ml-1 text-zinc-400 hover:text-white"
                  >
                    <Icon name="close" size={16} />
                  </button>
                )}
              </>
            )}
          </div>

          {user ? (
            <button
              type="button"
              onClick={() => void signOut()}
              title={user.email ?? "Sign out"}
              className="flex h-8 w-8 items-center justify-center rounded-[4px] bg-[#e50914] text-xs font-bold text-white transition hover:opacity-90"
            >
              {(user.email?.[0] || "U").toUpperCase()}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setAuthModalOpen(true, "signin")}
              className="rounded-[4px] bg-[#e50914] px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-[#f6121d]"
            >
              Sign In
            </button>
          )}
        </div>
      </div>
    </header>
  )
}
