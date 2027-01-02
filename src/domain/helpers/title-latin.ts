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

function pickLatinAlternativeTitle(detail: TmdbMediaDetail): string {
  const list =
    detail.alternative_titles?.titles ??
    detail.alternative_titles?.results ??
    []
  if (list.length === 0) return ""

  const originCountries = new Set(detail.origin_country ?? [])
  const latinItems = list.filter((item) => isLatinScript(item.title))
  if (latinItems.length === 0) return ""

  const romanizedMatch = latinItems.find((item) =>
    /roman|romaji|latin|hepburn/i.test(item.type ?? "")
  )
  if (romanizedMatch) return romanizedMatch.title.trim()

  const originMatch = latinItems.find(
    (item) => item.iso_3166_1 && originCountries.has(item.iso_3166_1)
  )
  if (originMatch) return originMatch.title.trim()

  return ""
}

function getEnglishTitle(detail: TmdbMediaDetail): string {
  const enData = detail.translations?.translations?.find(
    (t) => t.iso_639_1 === "en"
  )?.data
  const enTranslation = (enData?.title || enData?.name || "").trim()
  if (isLatinScript(enTranslation)) return enTranslation

  const display = (detail.title || detail.name || "").trim()
  if (isLatinScript(display)) return display

  return enTranslation || display
}

/**
 * Resolve the display title following user rules:
 * 1. Always keep original_title/original_name if it is Latin-script (no translation).
 * 2. If non-Latin (KR, JP, CN, TH, etc.), prefer Latin/romanized alternative title if available.
 * 3. Otherwise fall back to English title if available.
 * 4. Otherwise keep original_title/original_name as-is.
 */
export function resolveDisplayTitle(detail?: TmdbMediaDetail | null): string {
  if (!detail) return "Untitled"

  const rawOriginal = (detail.original_title || detail.original_name || "").trim()
  if (isLatinScript(rawOriginal)) {
    return rawOriginal
  }

  const latinAlt = pickLatinAlternativeTitle(detail)
  if (latinAlt) {
    return latinAlt
  }

  const english = getEnglishTitle(detail)
  if (english) {
    return english
  }

  return rawOriginal || (detail.title || detail.name || "").trim() || "Untitled"
}

export interface ApiTitlePair {
  /** English or Latin-script title used for source/subtitle API requests. */
  englishTitle: string
  /** Original title when Latin-script; otherwise Latin/romanized or English fallback. */
  originalTitle: string
}

export function resolveApiTitles(detail?: TmdbMediaDetail | null): ApiTitlePair {
  if (!detail) {
    return { englishTitle: "", originalTitle: "" }
  }

  const rawOriginal = (detail.original_title || detail.original_name || "").trim()
  const enTitle = getEnglishTitle(detail)
  const latinAlt = pickLatinAlternativeTitle(detail)

  const englishTitle =
    (isLatinScript(enTitle) ? enTitle : "") ||
    latinAlt ||
    (isLatinScript(rawOriginal) ? rawOriginal : "") ||
    enTitle ||
    rawOriginal

  const originalTitle = isLatinScript(rawOriginal)
    ? rawOriginal
    : latinAlt || englishTitle || rawOriginal

  return {
    englishTitle,
    originalTitle,
  }
}
