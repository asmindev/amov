import { loadAllProgress } from "@/hooks/use-watch-progress"

/**
 * Returns the saved resume position (seconds) for the given media.
 *
 * For TV, the saved entry must match the requested season/episode —
 * progress is stored per show (`tv_{id}`), so without this check a
 * newly opened episode would resume at the previous episode's position.
 */
export function getSavedTimestamp(
  mediaType: "movie" | "tv",
  movieId: number,
  season?: number,
  episode?: number
): number {
  try {
    const all = loadAllProgress()
    if (mediaType === "tv") {
      const entry = all[`tv_${movieId}`]
      if (!entry) return 0
      if (entry.season !== season || entry.episode !== episode) return 0
      return typeof entry.timestamp === "number" ? entry.timestamp : 0
    }
    // Prefer mediaType-prefixed key, fall back to legacy movie_ for backward compat
    const ts = all[`${mediaType}_${movieId}`]?.timestamp
    return typeof ts === "number"
      ? ts
      : (all[`movie_${movieId}`]?.timestamp ?? 0)
  } catch {
    return 0
  }
}
