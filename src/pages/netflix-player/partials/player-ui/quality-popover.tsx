import { Button } from "@/components/ui/button"
import { useState, useRef, useEffect } from "react"
import type { StreamSource } from "@/api/decryptor.api"

function formatLabel(src: StreamSource): string | null {
  const url = (src.url ?? "").toLowerCase()
  const type = (src.type ?? "").toLowerCase()
  if (type.includes("hls") || url.includes(".m3u8")) return "HLS"
  if (type.includes("dash") || url.includes(".mpd")) return "DASH"
  return null
}

interface QualityPopoverProps {
  sources: StreamSource[]
  selectedQuality: number
  setSelectedQuality: (q: number) => void
}

export function QualityPopover({
  sources,
  selectedQuality,
  setSelectedQuality,
}: QualityPopoverProps) {
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false)
      }
    }
    if (open) document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [open])

  return (
    <div className="relative" ref={containerRef}>
      <Button
        variant="ghost"
        size="icon"
        onClick={(e) => {
          e.stopPropagation()
          setOpen(!open)
        }}
        className="group/btn relative flex h-10 w-10 scale-95 flex-col items-center justify-center rounded-full text-secondary transition-all duration-200 hover:bg-white/10 hover:text-white active:scale-90 max-md:h-9 max-md:w-9"
      >
        <span className="material-symbols-outlined text-2xl md:text-4xl!">
          high_quality
        </span>
        <span className="text-label-sm pointer-events-none absolute -top-10 left-1/2 -translate-x-1/2 rounded bg-[#222222] px-2 py-1 font-label-sm whitespace-nowrap text-[#e2e2e2] opacity-0 transition-opacity group-hover/btn:opacity-100">
          Quality
        </span>
        {selectedQuality !== 0 && (
          <span className="absolute -bottom-2 h-1 w-1 rounded-full bg-primary-container" />
        )}
      </Button>
      {open && (
        <div
          className="absolute right-0 bottom-full z-50 mb-4 flex w-auto min-w-48 origin-bottom-right animate-in flex-col rounded-xl border border-border/50 bg-[#1a1a1a]/95 p-3 shadow-2xl backdrop-blur-md zoom-in-95"
          onClick={(e) => e.stopPropagation()}
        >
          <p className="text-label-sm mb-2 font-label-sm tracking-wider text-secondary uppercase">
            Playback Quality
          </p>
          <div className="flex flex-col gap-1">
            {sources.map((src, i) => (
              <Button
                key={src.url}
                variant="ghost"
                className={`justify-between rounded-lg px-3 py-2 text-sm font-normal transition-colors ${
                  i === selectedQuality
                    ? "bg-primary/10 text-primary hover:bg-primary/20"
                    : "text-muted-foreground hover:bg-white/5 hover:text-white"
                }`}
                onClick={() => {
                  setSelectedQuality(i)
                  setOpen(false)
                }}
              >
                <span>
                  {src.quality}
                  {src.size ? ` (${src.size})` : ""}
                </span>
                {formatLabel(src) && (
                  <span className="ml-2 rounded bg-white/10 px-1.5 py-0.5 text-[10px] font-semibold tracking-wide text-secondary uppercase">
                    {formatLabel(src)}
                  </span>
                )}
                {i === 0 && (
                  <span className="ml-2 text-xs text-secondary">Best</span>
                )}
                {i === selectedQuality && (
                  <span className="material-symbols-outlined ml-2 text-[18px]!">
                    check
                  </span>
                )}
              </Button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
