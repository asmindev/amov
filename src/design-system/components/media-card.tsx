import { memo } from "react"
import { LandscapeMediaCard } from "./media-card/landscape-media-card"
import { PortraitMediaCard } from "./media-card/portrait-media-card"
import { Top10MediaCard } from "./media-card/top10-media-card"
import type { MediaCardProps } from "./media-card/types"

export type { MediaCardProps }
export { LandscapeMediaCard, PortraitMediaCard, Top10MediaCard }

export const MediaCard = memo(function MediaCard(props: MediaCardProps) {
  if (props.variant === "portrait") {
    return <PortraitMediaCard {...props} />
  }
  if (props.variant === "top10") {
    return <Top10MediaCard {...props} />
  }
  return <LandscapeMediaCard {...props} />
})
