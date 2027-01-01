import { Dialog, DialogContent } from "@/components/ui/dialog"

interface DetailTrailerDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  trailerKey: string
  title: string
}

export function DetailTrailerDialog({
  open,
  onOpenChange,
  trailerKey,
  title,
}: DetailTrailerDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl overflow-hidden border-border bg-black p-0 sm:max-w-4xl">
        <div className="aspect-video w-full">
          <iframe
            src={`https://www.youtube.com/embed/${trailerKey}?autoplay=1&rel=0`}
            title={`${title} Trailer`}
            allow="autoplay; encrypted-media; picture-in-picture"
            allowFullScreen
            className="h-full w-full"
          />
        </div>
      </DialogContent>
    </Dialog>
  )
}
