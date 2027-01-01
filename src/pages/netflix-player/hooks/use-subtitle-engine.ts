import { useEffect, useMemo, useRef, useState } from "react"
import type { StreamSubtitle } from "@/api/decryptor.api"
import type { PlaybackActions } from "../controller/use-player-controller"
import { DECRYPTOR_URL } from "@/lib/config"

export interface ParsedCue {
  start: number
  end: number
  text: string
  align?: number
}

interface UseSubtitleEngineOpts {
  selectedSub: string | null
  subOffset: number
  currentTime: number
  subtitles: StreamSubtitle[]
  actions: Pick<PlaybackActions, "dispatch">
}

const TIMESTAMP_RE = /(\d{1,2}:)?(\d{2}):(\d{2})[.,](\d{3})/
const UNSUPPORTED_HTML_TAG_RE = /<(?!\/?(?:i|b|u|font)(?:\s|>))[^>]+>/gi
const ASS_ALIGN_RE = /\{\\an([1-9])\}/
const ASS_TAG_RE = /\{[^}]*\}/g
const COMMA_DOT_RE = /(\d{2}:\d{2}:\d{2}),(\d{3})/g
const COMMA_MMSS_RE = /(\d{2}:\d{2}),(\d{3})/g
const TIMESTAMP_SHIFT_RE = /(\d{1,2}:)?(\d{2}):(\d{2})[.,](\d{3})/g

function parseTimestamp(ts: string): number {
  const clean = ts.trim().replace(",", ".")
  const match = clean.match(TIMESTAMP_RE)
  if (!match) return NaN
  const hours = match[1] ? parseFloat(match[1]) : 0
  const mins = parseFloat(match[2])
  const secs = parseFloat(match[3])
  const millis = parseFloat(match[4])
  return hours * 3600 + mins * 60 + secs + millis / 1000
}

/**
 * Line-based VTT/SRT parser that handles all formats:
 * - SRT with or without blank lines between cues
 * - SRT with or without cue numbers
 * - Standard VTT
 * - Mixed formats
 */
function parseCues(text: string): ParsedCue[] {
  const lines = text.split("\n")
  const cues: ParsedCue[] = []

  let i = 0
  // Skip WEBVTT header if present
  if (lines[0]?.trim().startsWith("WEBVTT")) {
    i = 1
    // Skip until first blank line after header
    while (i < lines.length && lines[i].trim() !== "") i++
    i++
  }

  while (i < lines.length) {
    // Skip blank lines
    while (i < lines.length && lines[i].trim() === "") i++
    if (i >= lines.length) break

    // Look for a timing line containing "-->"
    let timingIndex = -1
    let scan = i
    // Search ahead up to 3 lines for the timing line (SRT may have a cue number first)
    while (scan < Math.min(i + 4, lines.length)) {
      if (lines[scan].includes("-->")) {
        timingIndex = scan
        break
      }
      scan++
    }

    if (timingIndex === -1) {
      i++
      continue
    }

    const timingLine = lines[timingIndex]
    const arrowSplit = timingLine.split("-->")
    if (arrowSplit.length < 2) {
      i = timingIndex + 1
      continue
    }

    const startStr = arrowSplit[0]
    const endPart = arrowSplit[1].trim().split(/[\s\t]+/)[0]
    const start = parseTimestamp(startStr)
    const end = parseTimestamp(endPart)

    if (isNaN(start) || isNaN(end)) {
      i = timingIndex + 1
      continue
    }

    // Collect text lines after the timing line until next blank line or next timing line
    i = timingIndex + 1
    const textLines: string[] = []
    while (
      i < lines.length &&
      lines[i].trim() !== "" &&
      !lines[i].includes("-->")
    ) {
      textLines.push(lines[i])
      i++
    }

    const rawText = textLines.join("\n")
    const alignMatch = rawText.match(ASS_ALIGN_RE)
    const align = alignMatch ? parseInt(alignMatch[1], 10) : undefined
    const text = rawText
      .replace(ASS_TAG_RE, "")
      .replace(UNSUPPORTED_HTML_TAG_RE, "")
      .trim()
    if (text) {
      cues.push(align !== undefined ? { start, end, text, align } : { start, end, text })
    }
  }

  return cues
}

/**
 * Apply time offset to VTT/SRT timestamps in-place text.
 * Handles both comma and dot decimal separators.
 */
function shiftTimestamps(text: string, offset: number): string {
  // Always normalize timestamps (convert commas to dots for WebVTT compatibility)
  const normalized = text
    .replace(COMMA_DOT_RE, "$1.$2")
    .replace(COMMA_MMSS_RE, "$1.$2")
  if (offset === 0) return normalized
  return normalized.replace(TIMESTAMP_SHIFT_RE, (_match, h, m, s, ms) => {
    const hours = h ? parseFloat(h) : 0
    const mins = parseInt(m)
    const secs = parseInt(s)
    const millis = parseInt(ms)
    let totalSeconds = hours * 3600 + mins * 60 + secs + millis / 1000
    totalSeconds += offset
    if (totalSeconds < 0) totalSeconds = 0

    const outH = Math.floor(totalSeconds / 3600)
    const outM = Math.floor((totalSeconds % 3600) / 60)
    const outS = Math.floor(totalSeconds % 60)
    const outMs = Math.floor(Math.round((totalSeconds % 1) * 1000))

    const pad = (n: number, len = 2) => String(n).padStart(len, "0")
    if (h || outH > 0) {
      return `${pad(outH)}:${pad(outM)}:${pad(outS)}.${pad(outMs, 3)}`
    } else {
      return `${pad(outM)}:${pad(outS)}.${pad(outMs, 3)}`
    }
  })
}

/**
 * Subtitle engine for the player rewrite.
 *
 * Ports use-subtitles.ts and use-auto-select-subtitle.ts to the reducer:
 * - auto-selects the default (Indonesian) subtitle when none is chosen
 * - fetches the selected subtitle, shifts timestamps by subOffset, wraps it
 *   as a WebVTT blob URL and parses cues (behavior preserved from the old hook)
 * - dispatches SET_VTT / SET_CUES / SET_SUB_ERROR / SET_SUB to the store
 *
 * `currentCues` in the store holds the cues active at `currentTime`, recomputed
 * on every timeupdate (mirrors the old useMemo on [parsedCues, currentTime]).
 */
export function useSubtitleEngine({
  selectedSub,
  subOffset,
  currentTime,
  subtitles,
  actions,
}: UseSubtitleEngineOpts) {
  const dispatchRef = useRef(actions.dispatch)
  const [rawSubText, setRawSubText] = useState<string | null>(null)
  const blobUrlRef = useRef<string | null>(null)

  // Sync the dispatch ref on every render (actions object identity is stable,
  // but keep the pattern consistent with the other rewired hooks).
  useEffect(() => {
    dispatchRef.current = actions.dispatch
  })

  // Auto-select a default subtitle (Indonesian) when none is chosen yet.
  useEffect(() => {
    if (subtitles.length > 0 && selectedSub === null) {
      const defaultSub = subtitles.find(
        (s) =>
          s.lang === "id" ||
          s.lang === "ind" ||
          s.lang === "in" ||
          (s.language || "").toLowerCase().includes("indonesi")
      )
      if (defaultSub) {
        dispatchRef.current({ type: "SET_SUB", url: defaultSub.url })
      }
    }
  }, [subtitles, selectedSub])

  // Fetch the selected subtitle once per selectedSub (never re-fetch on subOffset changes).
  useEffect(() => {
    const controller = new AbortController()
    let isCancelled = false

    async function fetchSubtitle() {
      if (!selectedSub) {
        setRawSubText(null)
        dispatchRef.current({ type: "SET_CUES", cues: [] })
        dispatchRef.current({ type: "SET_VTT", url: null })
        dispatchRef.current({ type: "SET_SUB_ERROR", error: false })
        return
      }
      dispatchRef.current({ type: "SET_SUB_ERROR", error: false })
      try {
        let fetchUrl = selectedSub
        const needsProxy = [
          "ironwallnet.net",
          "hakunaymatata.com",
          "aoneroom.com",
          "themoviebox.xyz",
        ].some((domain) => fetchUrl.includes(domain))

        if (fetchUrl.startsWith("/")) {
          fetchUrl = `${DECRYPTOR_URL}${fetchUrl}`
        }

        if (needsProxy && !fetchUrl.includes(DECRYPTOR_URL)) {
          fetchUrl = `${DECRYPTOR_URL}/proxy?url=${encodeURIComponent(fetchUrl)}`
        }

        const res = await fetch(fetchUrl, { signal: controller.signal })
        if (!res.ok) throw new Error("fetch sub error")
        let text = await res.text()

        text = text
          .replace(/^\uFEFF/, "")
          .replace(/\r\n/g, "\n")
          .replace(/\r/g, "\n")

        if (!isCancelled) {
          setRawSubText(text)
        }
      } catch (err) {
        if ((err as Error)?.name === "AbortError") return
        console.error("Subtitle fetch error", err)
        if (!isCancelled) {
          setRawSubText(null)
          dispatchRef.current({ type: "SET_SUB_ERROR", error: true })
          dispatchRef.current({ type: "SET_VTT", url: null })
          dispatchRef.current({ type: "SET_CUES", cues: [] })
        }
      }
    }

    void fetchSubtitle()

    return () => {
      isCancelled = true
      controller.abort()
      setRawSubText(null)
    }
  }, [selectedSub])

  // Shift timestamps and parse cues in-memory when subOffset or rawSubText changes.
  const { finalVttText, parsedCues } = useMemo(() => {
    if (!rawSubText) {
      return { finalVttText: null as string | null, parsedCues: [] as ParsedCue[] }
    }
    const shiftedText = shiftTimestamps(rawSubText, subOffset)
    let vtt = shiftedText.trim()
    if (!vtt.startsWith("WEBVTT")) {
      vtt = "WEBVTT\n\n" + vtt
    }
    return { finalVttText: vtt, parsedCues: parseCues(vtt) }
  }, [rawSubText, subOffset])

  // Create/revoke the WebVTT Blob URL and notify the player store.
  useEffect(() => {
    if (!finalVttText) {
      dispatchRef.current({ type: "SET_VTT", url: null })
      dispatchRef.current({ type: "SET_CUES", cues: [] })
      if (blobUrlRef.current) {
        URL.revokeObjectURL(blobUrlRef.current)
        blobUrlRef.current = null
      }
      return
    }

    if (blobUrlRef.current) URL.revokeObjectURL(blobUrlRef.current)
    const blob = new Blob([finalVttText], { type: "text/vtt" })
    const url = URL.createObjectURL(blob)
    blobUrlRef.current = url

    dispatchRef.current({ type: "SET_VTT", url })

    return () => {
      dispatchRef.current({ type: "SET_VTT", url: null })
      dispatchRef.current({ type: "SET_CUES", cues: [] })
      if (blobUrlRef.current) {
        URL.revokeObjectURL(blobUrlRef.current)
        blobUrlRef.current = null
      }
    }
  }, [finalVttText])

  // Dispatch the cues active at currentTime.
  useEffect(() => {
    // Binary search for first cue whose end >= currentTime
    let lo = 0
    let hi = parsedCues.length
    while (lo < hi) {
      const mid = (lo + hi) >> 1
      if (parsedCues[mid].end < currentTime) lo = mid + 1
      else hi = mid
    }
    const result: ParsedCue[] = []
    for (let i = lo; i < parsedCues.length; i++) {
      const c = parsedCues[i]
      if (c.start > currentTime) break
      if (currentTime >= c.start && currentTime <= c.end) result.push(c)
    }
    dispatchRef.current({ type: "SET_CUES", cues: result })
  }, [parsedCues, currentTime])
}
