import { useEffect, useRef, useState } from "react"
import { useLocation, useNavigate } from "@tanstack/react-router"
import { useAuthStore } from "@/state/auth.store"

export function useNavbar() {
  const [scrolled, setScrolled] = useState(false)
  const [searchExpanded, setSearchExpanded] = useState(false)
  const [searchText, setSearchText] = useState("")
  const inputRef = useRef<HTMLInputElement | null>(null)
  const navigate = useNavigate()
  const location = useLocation()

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

  const openSearch = () => {
    setSearchExpanded(true)
    setTimeout(() => inputRef.current?.focus(), 50)
  }

  const handleSearchBlur = () => {
    if (!searchText && location.pathname !== "/search") {
      setSearchExpanded(false)
    }
  }

  return {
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
  }
}
