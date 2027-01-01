import { Button } from "@/components/ui/button"
import { Icon } from "@/design-system/components/icon"
import type { PlayerError } from "@/domain/types/player.types"

interface PlayerStatusOverlayProps {
  sourcesLoading: boolean
  buffering: boolean
  activeProvider: string
  streamError: PlayerError | null
  onRetry: () => void
  onBack: () => void
}

export function PlayerStatusOverlay({
  sourcesLoading,
  buffering,
  activeProvider,
  streamError,
  onRetry,
  onBack,
}: PlayerStatusOverlayProps) {
  if (streamError) {
    return (
      <div className="absolute inset-0 z-40 flex flex-col items-center justify-center gap-3.5 bg-background/95 px-6 text-center backdrop-blur-sm">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/15 text-primary ring-1 ring-primary/30">
          <Icon name="wifi_off" size={34} />
        </div>
        <h2 className="text-lg font-bold tracking-[0.01em] text-foreground sm:text-xl">
          {streamError.message}
        </h2>
        <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
          {streamError.details}
        </p>
        <div className="mt-2 flex items-center gap-3">
          <Button
            type="button"
            variant="secondary"
            onClick={onBack}
            className="h-10 rounded-[4px] px-5 text-sm font-medium"
          >
            Back
          </Button>
          <Button
            type="button"
            onClick={onRetry}
            className="h-10 rounded-[4px] bg-primary px-6 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            Try Again
          </Button>
        </div>
      </div>
    )
  }

  if (sourcesLoading || buffering) {
    return (
      <div className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 bg-black/40">
        <div className="h-11 w-11 animate-spin rounded-full border-2 border-white/20 border-t-primary" />
        <p className="text-xs font-medium tracking-[0.12em] text-zinc-200 uppercase">
          {sourcesLoading
            ? `Connecting to ${activeProvider}...`
            : "Buffering..."}
        </p>
      </div>
    )
  }

  return null
}
