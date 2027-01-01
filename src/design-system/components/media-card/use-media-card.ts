import { useEffect, useRef, useState } from "react"
import { useNavigate } from "@tanstack/react-router"
import { TMDB_GENRE_NAMES } from "@/core/constants/media.constants"
import { getMaturityLabel, getQualityLabel } from "@/domain/helpers/media-badges"
import { getTmdbImageUrl } from "@/domain/helpers/tmdb-image"
import type { NormalizedMedia } from "@/domain/types/media.types"
import { useLibraryStore } from "@/state/library.store"

export function useMediaCard(media: NormalizedMedia, interactive = true) {
  const navigate = useNavigate()
  const [expanded, setExpanded] = useState(false)
  const [liked, setLiked] = useState(false)
  const hoverTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const isSaved = useLibraryStore((s) =>
    s.isInWatchlist(media.mediaType, media.id)
  )
  const toggleWatchlist = useLibraryStore((s) => s.toggleWatchlist)

  useEffect(() => {
    return () => {
      if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current)
    }
  }, [])

  const portraitImageUrl = getTmdbImageUrl(
    media.posterPath || media.backdropPath,
    "w500"
  )
  const portraitThumbUrl = getTmdbImageUrl(
    media.posterPath || media.backdropPath,
    "w342"
  )
  const landscapeImageUrl = getTmdbImageUrl(
    media.backdropPath || media.posterPath,
    "w780"
  )

  const ratingNum = media.rating ?? 0
  const matchPct =
    ratingNum > 0 ? Math.min(99, Math.round(ratingNum * 10 + 14)) : 94
  const quality = getQualityLabel(media.popularity, media.releaseDate)
  const maturity = getMaturityLabel(false)
  const genreLabels = media.genreIds
    .map((id) => TMDB_GENRE_NAMES[id])
    .filter(Boolean)
    .slice(0, 3)

  const handleMouseEnter = () => {
    if (!interactive) return
    hoverTimerRef.current = setTimeout(() => setExpanded(true), 220)
  }

  const handleMouseLeave = () => {
    if (hoverTimerRef.current) {
      clearTimeout(hoverTimerRef.current)
      hoverTimerRef.current = null
    }
    setExpanded(false)
  }

  const goToDetail = () => {
    void navigate({
      to: "/movie/$movieId",
      params: { movieId: String(media.id) },
      search: { type: media.mediaType },
    })
  }

  const goToWatch = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    void navigate({
      to: "/watch/$mediaType/$id",
      params: { mediaType: media.mediaType, id: String(media.id) },
      search: {},
    })
  }

  const handleToggleWatchlist = (e: React.MouseEvent) => {
    e.stopPropagation()
    toggleWatchlist({
      type: media.mediaType,
      id: String(media.id),
      title: media.title,
      posterPath: media.posterPath ?? null,
    })
  }

  const handleToggleLike = (e: React.MouseEvent) => {
    e.stopPropagation()
    setLiked((prev) => !prev)
  }

  return {
    expanded,
    liked,
    isSaved,
    portraitImageUrl,
    portraitThumbUrl,
    landscapeImageUrl,
    ratingNum,
    matchPct,
    quality,
    maturity,
    genreLabels,
    handleMouseEnter,
    handleMouseLeave,
    goToDetail,
    goToWatch,
    handleToggleWatchlist,
    handleToggleLike,
  }
}
