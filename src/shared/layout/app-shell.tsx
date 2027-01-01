import { useEffect } from "react"
import { Outlet, useLocation } from "@tanstack/react-router"
import { AuthModal } from "@/features/auth/auth-modal"
import { useAuthStore } from "@/state/auth.store"
import { AppFooter } from "./footer"
import { MobileBottomNav } from "./mobile-nav"
import { TopNavbar } from "./navbar"

export function AppShell() {
  const location = useLocation()
  const initAuth = useAuthStore((s) => s.initAuth)
  const isPlayerRoute = location.pathname.startsWith("/watch")

  useEffect(() => {
    void initAuth()
  }, [initAuth])

  return (
    <div className="min-h-screen bg-[#141414] text-white antialiased">
      {!isPlayerRoute && <TopNavbar />}

      <main className={isPlayerRoute ? "" : "pb-4 md:pb-0"}>
        <Outlet />
      </main>

      {!isPlayerRoute && <AppFooter />}
      {!isPlayerRoute && <MobileBottomNav />}
      <AuthModal />
    </div>
  )
}
