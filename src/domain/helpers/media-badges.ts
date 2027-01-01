export function getQualityLabel(
  popularity: number,
  releaseDate?: string
): "4K" | "UHD" | "HD" {
  const year = releaseDate ? parseInt(releaseDate.slice(0, 4), 10) : 0
  if (popularity >= 120 || year >= 2024) return "4K"
  if (popularity >= 40) return "UHD"
  return "HD"
}

export function getMaturityLabel(adult?: boolean): string {
  return adult ? "18+" : "13+"
}

export function getMatchPercentage(rating?: number, fallback = 94): number {
  if (!rating || rating <= 0) return fallback
  return Math.min(99, Math.round(rating * 10 + 14))
}
