export function getMaturityLabel(adult?: boolean): string {
  return adult ? "18+" : "13+"
}

export function getMatchPercentage(rating?: number, fallback = 94): number {
  if (!rating || rating <= 0) return fallback
  return Math.min(99, Math.round(rating * 10 + 14))
}
