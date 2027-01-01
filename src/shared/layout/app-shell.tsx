import { useEffect, useState } from "react"
import { Outlet, useLocation } from "@tanstack/react-router"
import { AuthModal } from "@/features/auth/auth-modal"
import { useAuthStore } from "@/state/auth.store"
import { SearchModal } from "@/shared/search/search-modal"
import { Footer } from "./footer"
import { MobileBottomNav } from "./mobile-nav"
import { TopNavbar } from "./navbar"

export function AppShell() {
  const [searchOpen, setSearchOpen] = useState(false)
  const location = useLocation()
  const initAuth = useAuthStore((s) => s.initAuth)

  const isPlayerRoute = location.pathname.startsWith("/watch")

  useEffect(() => {
    void initAuth()
  }, [initAuth])

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault()
        setSearchOpen((prev) => !prev)
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [])

  return (
    <div className="min-h-screen bg-[var(--ds-canvas)] text-[var(--ds-text-primary)] antialiased">
      {!isPlayerRoute && <TopNavbar onOpenSearch={() => setSearchOpen(true)} />}

      <main className={isPlayerRoute ? "" : "pb-20 md:pb-0"}>
        <Outlet />
      </main>

      {!isPlayerRoute && <Footer />}
      {!isPlayerRoute && (
        <MobileBottomNav onOpenSearch={() => setSearchOpen(true)} />
      )}

      <SearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
      <AuthModal />
    </div>
  )
}
