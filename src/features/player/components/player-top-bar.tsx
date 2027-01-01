import { useTranslation } from "react-i18next"
import { Button } from "@/components/ui/button"
import { cn } from "@/core/utils"
import { Icon } from "@/design-system/components/icon"
import type { PlayerMenu } from "../hooks/use-player-controller"

interface PlayerTopBarProps {
  visible: boolean
  title: string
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
  providers,
  providerIdx,
  activeProvider,
  sourcesCount,
  openMenu,
  onBack,
  onToggleProviderMenu,
  onSelectProvider,
}: PlayerTopBarProps) {
  const { t } = useTranslation()
  return (
    <div
      className={cn(
        "absolute inset-x-0 top-0 z-30 flex items-center justify-between gap-4 bg-gradient-to-b from-black/85 via-black/35 to-transparent px-4 py-5 transition-opacity duration-300 sm:px-8",
        visible || openMenu ? "opacity-100" : "pointer-events-none opacity-0"
      )}
    >
      <Button
        type="button"
        variant="ghost"
        aria-label={`Back from ${title}`}
        title={`Back to ${title}`}
        onClick={onBack}
        className="group h-11 max-w-[65vw] gap-2.5 rounded-full px-2 text-white/90 hover:bg-transparent hover:text-white dark:hover:bg-transparent"
      >
        <Icon
          name="arrow_back"
          size={30}
          className="transition-transform group-hover:scale-110"
        />
        <span className="truncate text-sm font-semibold tracking-[0.01em] sm:text-base">
          {title}
        </span>
      </Button>

      <div className="relative shrink-0">
        <Button
          type="button"
          variant="secondary"
          onClick={onToggleProviderMenu}
          className="h-9 gap-2 rounded-[4px] border border-border bg-popover/80 px-3.5 text-xs font-medium tracking-[0.01em] text-foreground backdrop-blur-md hover:bg-accent dark:bg-popover/80"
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
              {t("player.sources")} ({providers.length})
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
