import { AnimatePresence, motion } from "motion/react"
import { Icon } from "@/design-system/components/icon"
import type { SeekFeedbackState } from "../hooks/use-player-controller"

interface PlayerSeekOverlayProps {
  seekFeedback: SeekFeedbackState | null
}

export function PlayerSeekOverlay({ seekFeedback }: PlayerSeekOverlayProps) {
  const isBackward = seekFeedback?.direction === "backward"
  const isForward = seekFeedback?.direction === "forward"

  return (
    <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-between px-[12%] sm:px-[18%]">
      <div className="flex items-center justify-center">
        <AnimatePresence>
          {isBackward && seekFeedback && (
            <motion.div
              key="backward"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.16, ease: "easeOut" }}
              className="flex h-20 w-20 flex-col items-center justify-center gap-0.5 rounded-full bg-black/60 text-white shadow-xl backdrop-blur-md sm:h-24 sm:w-24"
            >
              <motion.div
                key={seekFeedback.nonce}
                initial={{ x: 4, opacity: 0.7 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ duration: 0.14, ease: "easeOut" }}
                className="flex flex-col items-center justify-center"
              >
                <Icon name="fast_rewind" filled size={32} />
                <span className="text-xs font-bold tracking-wide tabular-nums sm:text-sm">
                  -{seekFeedback.seconds}s
                </span>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="flex items-center justify-center">
        <AnimatePresence>
          {isForward && seekFeedback && (
            <motion.div
              key="forward"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.16, ease: "easeOut" }}
              className="flex h-20 w-20 flex-col items-center justify-center gap-0.5 rounded-full bg-black/60 text-white shadow-xl backdrop-blur-md sm:h-24 sm:w-24"
            >
              <motion.div
                key={seekFeedback.nonce}
                initial={{ x: -4, opacity: 0.7 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ duration: 0.14, ease: "easeOut" }}
                className="flex flex-col items-center justify-center"
              >
                <Icon name="fast_forward" filled size={32} />
                <span className="text-xs font-bold tracking-wide tabular-nums sm:text-sm">
                  +{seekFeedback.seconds}s
                </span>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
