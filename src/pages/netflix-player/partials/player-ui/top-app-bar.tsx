import { memo } from "react"
import { Link } from "@tanstack/react-router"
import type { Dispatch, SetStateAction } from "react"
import { Button } from "@/components/ui/button"

import { WatchpartyPopover } from "../../watchparty/room-overlay"
import type { WatchpartyPopoverProps } from "../../watchparty/room-overlay"

export interface TopAppBarProps {
  mediaType: "movie" | "tv"
  movieId: number
  movieTitle: string
  provider: string
  providerIndex: number
  allProviders: readonly string[]
  onProviderChange: (index: number) => void
  openMenu: string | null
  setOpenMenu: Dispatch<
    SetStateAction<"settings" | "provider" | "episodes" | null>
  >
  onStartWatchparty?: () => void
  isWatchpartyActive?: boolean
  watchpartyProps?: WatchpartyPopoverProps | null
}

export const TopAppBar = memo(function TopAppBar({
  mediaType,
  movieId,
  movieTitle,
  provider,
  providerIndex,
  allProviders,
  onProviderChange,
  openMenu,
  setOpenMenu,
  onStartWatchparty,
  isWatchpartyActive,
  watchpartyProps,
}: TopAppBarProps) {
  return (
    <div className="pointer-events-none fixed top-0 z-40 flex w-full items-center justify-between bg-linear-to-b from-black/80 to-transparent px-edge-margin-mobile py-4 md:px-edge-margin-desktop">
      <div className="flex min-w-0 flex-1 items-center gap-2 md:gap-4">
        <Link
          to="/$type/$id"
          params={{ type: mediaType, id: movieId.toString() }}
          replace
          className="pointer-events-auto flex h-12 w-12 items-center justify-center text-white/80 transition-all hover:scale-110 hover:text-white max-md:h-10 max-md:w-10"
          onClick={(e) => e.stopPropagation()}
        >
          <span
            className="material-symbols-outlined text-[36px] leading-none max-md:text-[24px]"
            style={{ fontVariationSettings: "'wght' 700" }}
          >
            arrow_back
          </span>
        </Link>
        <h1 className="min-w-0 flex-1 truncate text-lg leading-none font-bold tracking-wide text-white sm:max-w-md md:max-w-xl md:text-2xl lg:max-w-3xl">
          {movieTitle}
        </h1>
      </div>

      <div className="pointer-events-auto flex items-center gap-control-gap">
        <div className="relative">
          <Button
            variant="ghost"
            size="icon"
            className="group/btn relative flex h-12 w-12 scale-95 flex-col items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-white/10 hover:text-white active:scale-90 max-md:h-10 max-md:w-10"
            onClick={(e) => {
              e.stopPropagation()
              setOpenMenu(openMenu === "provider" ? null : "provider")
            }}
          >
            <span
              className="material-symbols-outlined text-2xl md:text-3xl!"
              data-icon="dns"
            >
              dns
            </span>
            <span className="pointer-events-none absolute top-full left-1/2 z-50 mt-2 -translate-x-1/2 rounded bg-[#222222] px-2 py-1 text-xs whitespace-nowrap text-[#e2e2e2] opacity-0 transition-opacity group-hover/btn:opacity-100">
              Server: {provider}
            </span>
          </Button>

          {openMenu === "provider" && (
            <div
              className="absolute top-full right-0 z-50 mt-2 flex w-48 animate-in flex-col rounded-xl border border-white/15 bg-black/85 p-1 text-white shadow-2xl backdrop-blur-xl fade-in-0 zoom-in-95"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-1 border-b border-white/10 px-3 py-2 text-[10px] font-bold tracking-wider text-muted-foreground uppercase">
                Select Server
              </div>
              {allProviders.map((p, i) => (
                <button
                  key={p}
                  type="button"
                  className={`flex w-full cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
                    i === providerIndex
                      ? "bg-primary/20 font-bold text-primary"
                      : "text-white/80 hover:bg-white/10 hover:text-white"
                  }`}
                  onClick={() => {
                    onProviderChange(i)
                    setOpenMenu(null)
                  }}
                >
                  <span>{p}</span>
                  {i === providerIndex && (
                    <span className="material-symbols-outlined text-sm text-primary">
                      check
                    </span>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        {isWatchpartyActive && watchpartyProps ? (
          <WatchpartyPopover {...watchpartyProps} />
        ) : onStartWatchparty ? (
          <Button
            variant="ghost"
            size="icon"
            className="group/btn relative flex h-12 w-12 scale-95 flex-col items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-white/10 hover:text-white active:scale-90 max-md:h-10 max-md:w-10"
            onClick={(e) => {
              e.stopPropagation()
              onStartWatchparty()
            }}
          >
            <span className="material-symbols-outlined text-2xl md:text-3xl!">
              groups
            </span>
            <span className="pointer-events-none absolute top-full left-1/2 z-50 mt-2 -translate-x-1/2 rounded bg-[#222222] px-2 py-1 text-xs whitespace-nowrap text-[#e2e2e2] opacity-0 transition-opacity group-hover/btn:opacity-100">
              Start Watchparty
            </span>
          </Button>
        ) : null}
      </div>
    </div>
  )
})
