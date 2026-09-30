import { useEffect, useState } from "react"
import { motion } from "motion/react"

interface NextEpisodeOverlayProps {
  /** e.g. "S1 · E5" */
  label: string
  /** Next episode title, if known */
  sublabel?: string
  /** Seconds before auto-advancing (default 8) */
  countdownSeconds?: number
  onPlayNow: () => void
  onCancel: () => void
}

export function NextEpisodeOverlay({
  label,
  sublabel,
  countdownSeconds = 8,
  onPlayNow,
  onCancel,
}: NextEpisodeOverlayProps) {
  const [remaining, setRemaining] = useState(countdownSeconds)

  useEffect(() => {
    if (remaining <= 0) {
      onPlayNow()
      return
    }
    const timer = setTimeout(() => setRemaining((r) => r - 1), 1000)
    return () => clearTimeout(timer)
  }, [remaining, onPlayNow])

  const progressPct =
    countdownSeconds > 0 ? (remaining / countdownSeconds) * 100 : 0

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
      className="pointer-events-auto absolute right-4 bottom-36 z-50 w-72 overflow-hidden rounded-xl border border-white/15 bg-black/85 shadow-2xl backdrop-blur-xl md:right-8 md:bottom-40"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="p-4">
        <p className="text-[11px] font-extrabold tracking-wider text-white/50 uppercase">
          Next episode
        </p>
        <p className="mt-1 line-clamp-1 text-sm font-bold text-white">
          {label}
        </p>
        {sublabel && (
          <p className="mt-0.5 line-clamp-1 text-xs text-white/60">
            {sublabel}
          </p>
        )}

        <div className="mt-3 flex items-center gap-2">
          <button
            type="button"
            onClick={onPlayNow}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-primary px-3 py-2 text-sm font-bold text-black transition-colors hover:bg-gray-200 active:scale-95"
          >
            <span className="material-symbols-outlined fill !text-[18px]">
              play_arrow
            </span>
            Play now ({remaining}s)
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg bg-white/10 px-3 py-2 text-sm font-semibold text-white/80 transition-colors hover:bg-white/20 hover:text-white active:scale-95"
            aria-label="Cancel next episode"
          >
            Cancel
          </button>
        </div>
      </div>

      {/* Countdown bar */}
      <div className="h-1 w-full bg-white/10">
        <div
          className="h-full bg-primary transition-[width] duration-1000 ease-linear"
          style={{ width: `${progressPct}%` }}
        />
      </div>
    </motion.div>
  )
}
