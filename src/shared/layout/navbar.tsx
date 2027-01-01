import { Link, useLocation } from "@tanstack/react-router"
import { useTranslation } from "react-i18next"
import { Button } from "@/components/ui/button"
import { cn } from "@/core/utils"
import { Icon } from "@/design-system/components/icon"
import { LanguageSwitcher } from "@/shared/components/language-switcher"
import { useNavbar } from "./use-navbar"

export function TopNavbar() {
  const { t } = useTranslation()
  const location = useLocation()
  const {
    scrolled,
    isSearchOpen,
    searchText,
    inputRef,
    user,
    setAuthModalOpen,
    signOut,
    handleSearchChange,
    openSearch,
    handleSearchBlur,
  } = useNavbar()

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
              {t("nav.home")}
            </Link>
            <Link
              to="/search"
              search={{ type: "tv" }}
              className="text-sm text-[#e5e5e5] transition-colors hover:text-[#b3b3b3]"
            >
              {t("nav.series")}
            </Link>
            <Link
              to="/search"
              search={{ type: "movie" }}
              className="text-sm text-[#e5e5e5] transition-colors hover:text-[#b3b3b3]"
            >
              {t("nav.movies")}
            </Link>
          </nav>
        </div>

        {/* Right: Inline Expandable Search + Language Switcher + Profile */}
        <div className="flex items-center gap-3 sm:gap-4">
          <div
            className={cn(
              "hidden items-center transition-all duration-200 md:flex",
              isSearchOpen
                ? "w-64 border border-white/85 bg-black/85 px-2.5 py-1.5"
                : "w-9 justify-center border border-transparent"
            )}
          >
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label={t("nav.search")}
              onClick={openSearch}
              className="text-foreground hover:bg-transparent"
            >
              <Icon name="search" size={22} />
            </Button>
            {isSearchOpen && (
              <>
                <input
                  ref={inputRef}
                  value={searchText}
                  onChange={(e) => handleSearchChange(e.target.value)}
                  onBlur={handleSearchBlur}
                  placeholder={t("nav.searchPlaceholder")}
                  className="ml-2 w-full bg-transparent text-xs text-white placeholder-zinc-400 outline-none"
                />
                {searchText && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-xs"
                    aria-label={t("nav.clearSearch")}
                    onClick={() => handleSearchChange("")}
                    className="ml-1 text-muted-foreground hover:text-foreground"
                  >
                    <Icon name="close" size={16} />
                  </Button>
                )}
              </>
            )}
          </div>

          <LanguageSwitcher />

          {user ? (
            <Button
              type="button"
              size="icon"
              onClick={() => void signOut()}
              title={user.email ?? t("common.signOut")}
              className="h-8 w-8 rounded-[4px] bg-primary text-xs font-bold text-primary-foreground hover:bg-primary/90"
            >
              {(user.email?.[0] || "U").toUpperCase()}
            </Button>
          ) : (
            <Button
              type="button"
              size="sm"
              onClick={() => setAuthModalOpen(true, "signin")}
              className="h-8 rounded-[4px] bg-primary px-3.5 text-xs font-semibold text-primary-foreground hover:bg-primary/90"
            >
              {t("common.signIn")}
            </Button>
          )}
        </div>
      </div>
    </header>
  )
}
