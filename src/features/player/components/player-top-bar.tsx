import { Button } from "@/components/ui/button"
import { cn } from "@/core/utils"
import { Icon } from "@/design-system/components/icon"
import type { MediaType } from "@/domain/types/media.types"
import type { PlayerMenu } from "../hooks/use-player-controller"

interface PlayerTopBarProps {
  visible: boolean
  title: string
  mediaType: MediaType
  season?: number
  episode?: number
  episodeTitle?: string
  providers: string[]
  providerIdx: number
  activeProvider: string
  sourcesCount: number
  openMenu: PlayerMenu
  onBack: () => void
  onToggleProviderMenu: () => void
  onSelectProvider: (idx: number) => void
}

export function PlayerTopBar({
  visible,
  title,
  mediaType,
  season,
  episode,
  episodeTitle,
  providers,
  providerIdx,
  activeProvider,
  sourcesCount,
  openMenu,
  onBack,
  onToggleProviderMenu,
  onSelectProvider,
}: PlayerTopBarProps) {
  return (
    <div
      className={cn(
        "absolute inset-x-0 top-0 z-30 flex items-center justify-between gap-4 bg-gradient-to-b from-black/90 via-black/45 to-transparent px-4 py-4 transition-opacity duration-300 sm:px-8",
        visible || openMenu ? "opacity-100" : "pointer-events-none opacity-0"
      )}
    >
      <Button
        type="button"
        variant="ghost"
        onClick={onBack}
        className="h-auto min-w-0 gap-2.5 px-2 py-1.5 text-foreground/90 hover:bg-white/10 hover:text-foreground dark:hover:bg-white/10"
      >
        <Icon name="arrow_back" size={26} />
        <div className="flex min-w-0 flex-col items-start text-left">
          <span className="max-w-[55vw] truncate text-sm font-medium tracking-[0.01em] sm:text-base">
            {title}
          </span>
          {mediaType === "tv" && season && episode && (
            <span className="max-w-[55vw] truncate text-xs font-normal text-muted-foreground">
              S{season}:E{episode}
              {episodeTitle ? ` — ${episodeTitle}` : ""}
            </span>
          )}
        </div>
      </Button>

      <div className="relative shrink-0">
        <Button
          type="button"
          variant="secondary"
          onClick={onToggleProviderMenu}
          className="h-9 gap-2 rounded-[4px] border border-border bg-popover/85 px-3.5 text-xs font-medium tracking-[0.01em] text-foreground backdrop-blur-md hover:bg-accent dark:bg-popover/85"
        >
          <Icon name="dns" size={16} className="text-primary" />
          <span>{activeProvider}</span>
          {sourcesCount > 0 && (
            <span className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] text-muted-foreground">
              {sourcesCount}
            </span>
          )}
          <Icon
            name="expand_more"
            size={16}
            className="text-muted-foreground"
          />
        </Button>

        {openMenu === "provider" && (
          <div className="absolute right-0 mt-2 w-56 rounded-[6px] border border-border bg-popover/95 p-1.5 shadow-2xl backdrop-blur-xl">
            <p className="px-2.5 py-1.5 text-[11px] font-medium tracking-[0.08em] text-muted-foreground uppercase">
              Sources ({providers.length})
            </p>
            <div className="max-h-72 space-y-0.5 overflow-y-auto pr-1">
              {providers.map((p, idx) => {
                const isSelected = idx === providerIdx
                return (
                  <Button
                    key={p}
                    type="button"
                    variant="ghost"
                    onClick={() => onSelectProvider(idx)}
                    className={cn(
                      "h-8 w-full justify-between rounded-[4px] px-2.5 text-xs font-medium",
                      isSelected
                        ? "bg-primary text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground dark:hover:bg-primary/90"
                        : "text-zinc-200 hover:bg-accent hover:text-foreground"
                    )}
                  >
                    <span>{p}</span>
                    {isSelected && <Icon name="check" size={15} />}
                  </Button>
                )
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
