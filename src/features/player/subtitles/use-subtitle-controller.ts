import { useEffect, useMemo, useState } from "react"
import { parseCues, shiftTimestamps } from "@/domain/helpers/subtitle-parser"
import type { ParsedCue, StreamSubtitle } from "@/domain/types/player.types"
import { subtitleService } from "@/services/subtitles/subtitle.service"

export function useSubtitleController(
  subtitles: StreamSubtitle[],
  selectedSubUrl: string | null,
  onSelectSub: (url: string | null) => void,
  subOffset: number,
  currentTime: number
) {
  const [rawText, setRawText] = useState<string | null>(null)
  const [subError, setSubError] = useState(false)

  // Auto-select Indonesian subtitle once when list arrives
  useEffect(() => {
    if (subtitles.length > 0 && selectedSubUrl === null) {
      const idSub = subtitles.find(
        (s) =>
          s.lang === "id" ||
          s.lang === "ind" ||
          s.lang === "in" ||
          (s.language || "").toLowerCase().includes("indonesi")
      )
      if (idSub) onSelectSub(idSub.url)
    }
  }, [subtitles, selectedSubUrl, onSelectSub])

  // Fetch subtitle text once per selectedSubUrl (never re-fetch on subOffset changes)
  useEffect(() => {
    if (!selectedSubUrl) return
    const controller = new AbortController()
    let cancelled = false

    subtitleService
      .fetchSubtitleText(selectedSubUrl, controller.signal)
      .then((text) => {
        if (!cancelled) {
          setSubError(false)
          setRawText(text)
        }
      })
      .catch((err) => {
        if ((err as Error)?.name === "AbortError") return
        if (!cancelled) {
          setSubError(true)
          setRawText(null)
        }
      })

    return () => {
      cancelled = true
      controller.abort()
    }
  }, [selectedSubUrl])

  const parsedCues = useMemo<ParsedCue[]>(() => {
    if (!selectedSubUrl || !rawText) return []
    const shifted = shiftTimestamps(rawText, subOffset).trim()
    const vtt = shifted.startsWith("WEBVTT") ? shifted : `WEBVTT\n\n${shifted}`
    return parseCues(vtt)
  }, [selectedSubUrl, rawText, subOffset])

  const activeCues = useMemo<ParsedCue[]>(() => {
    if (parsedCues.length === 0) return []
    let lo = 0
    let hi = parsedCues.length - 1
    let firstIdx = parsedCues.length
    while (lo <= hi) {
      const mid = (lo + hi) >> 1
      if (parsedCues[mid].end >= currentTime) {
        firstIdx = mid
        hi = mid - 1
      } else {
        lo = mid + 1
      }
    }
    const out: ParsedCue[] = []
    for (let i = firstIdx; i < parsedCues.length; i++) {
      const c = parsedCues[i]
      if (c.start > currentTime) break
      if (c.end >= currentTime) out.push(c)
    }
    return out
  }, [parsedCues, currentTime])

  return { activeCues, subError }
}
