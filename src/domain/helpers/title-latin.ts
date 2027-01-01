import type { TmdbMediaDetail } from "@/domain/types/media.types"

// Matches ASCII + Latin Extended characters, digits, whitespace, and common punctuation.
// Rejects non-Latin scripts such as Japanese, Korean, Thai, Chinese, Arabic, Cyrillic, etc.
const LATIN_ONLY_RE =
  /^[\u0020-\u024F\u1E00-\u1EFF\u2000-\u206F]+$/

export function isLatinScript(text?: string | null): boolean {
  const trimmed = (text ?? "").trim()
  if (!trimmed) return false
  return LATIN_ONLY_RE.test(trimmed)
}

export interface ApiTitlePair {
  /** English or Latin-script title used for source/subtitle API requests. */
  englishTitle: string
  /** Original title when Latin-script; otherwise falls back to englishTitle. */
  originalTitle: string
}

export function resolveApiTitles(detail?: TmdbMediaDetail | null): ApiTitlePair {
  if (!detail) {
    return { englishTitle: "", originalTitle: "" }
  }

  const enTranslation = detail.translations?.translations?.find(
    (t) => t.iso_639_1 === "en"
  )?.data
  const enCandidate = (enTranslation?.title || enTranslation?.name || "").trim()

  const displayTitle = (detail.title || detail.name || "").trim()
  const rawOriginal = (detail.original_title || detail.original_name || "").trim()

  const englishTitle =
    (isLatinScript(enCandidate) ? enCandidate : "") ||
    (isLatinScript(displayTitle) ? displayTitle : "") ||
    (isLatinScript(rawOriginal) ? rawOriginal : "") ||
    enCandidate ||
    displayTitle ||
    rawOriginal

  const originalTitle = isLatinScript(rawOriginal) ? rawOriginal : englishTitle

  return {
    englishTitle,
    originalTitle,
  }
}
