import { API_CONFIG } from "@/core/config/api.config"

export type TmdbPosterSize = "w185" | "w342" | "w500" | "w780" | "original"
export type TmdbBackdropSize = "w300" | "w780" | "w1280" | "original"

export function getTmdbImageUrl(
  path: string | null | undefined,
  size: TmdbPosterSize | TmdbBackdropSize = "w500"
): string | null {
  if (!path) return null
  if (path.startsWith("http")) return path
  const base = API_CONFIG.imageBaseUrl.replace(/\/$/, "")
  const clean = path.startsWith("/") ? path : `/${path}`
  return `${base}/${size}${clean}`
}

export function pickTmdbLogoUrl(
  logos?: Array<{
    file_path: string
    iso_639_1?: string | null
    vote_average?: number
  }>
): string | null {
  if (!logos || logos.length === 0) return null
  const preferred =
    logos.find((l) => l.iso_639_1 === "en") ??
    logos.find((l) => l.iso_639_1 === null) ??
    logos[0]
  return getTmdbImageUrl(preferred?.file_path, "w500")
}
