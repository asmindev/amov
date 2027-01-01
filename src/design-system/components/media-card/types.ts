import type { NormalizedMedia } from "@/domain/types/media.types"

export interface MediaCardProps {
  media: NormalizedMedia
  variant?: "landscape" | "portrait" | "continue-watching" | "top10"
  inlineExpand?: boolean
  rank?: number
  recentlyAdded?: boolean
  progressRatio?: number
  episodeLabel?: string
  onRemoveProgress?: () => void
  className?: string
}
