import type { ParsedCue } from "@/domain/types/player.types"

const TIMESTAMP_RE = /(\d{1,2}:)?(\d{2}):(\d{2})[.,](\d{3})/
const UNSUPPORTED_HTML_TAG_RE = /<(?!\/?(?:i|b|u|font)(?:\s|>))[^>]+>/gi
const ASS_ALIGN_RE = /\{\\an([1-9])\}/
const ASS_TAG_RE = /\{[^}]*\}/g
const COMMA_DOT_RE = /(\d{2}:\d{2}:\d{2}),(\d{3})/g
const COMMA_MMSS_RE = /(\d{2}:\d{2}),(\d{3})/g

export function parseTimestamp(ts: string): number {
  const clean = ts.trim().replace(",", ".")
  const match = clean.match(TIMESTAMP_RE)
  if (!match) return NaN
  const hours = match[1] ? parseFloat(match[1]) : 0
  const mins = parseInt(match[2], 10)
  const secs = parseInt(match[3], 10)
  const millis = parseInt(match[4], 10)
  return hours * 3600 + mins * 60 + secs + millis / 1000
}

export function parseCues(text: string): ParsedCue[] {
  const lines = text.split("\n")
  const cues: ParsedCue[] = []
  let i = 0

  if (lines[0]?.trim().startsWith("WEBVTT")) {
    i = 1
    while (i < lines.length && lines[i].trim() !== "") i++
    i++
  }

  while (i < lines.length) {
    while (i < lines.length && lines[i].trim() === "") i++
    if (i >= lines.length) break

    let timingIndex = -1
    let scan = i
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

    const arrowSplit = lines[timingIndex].split("-->")
    if (arrowSplit.length < 2) {
      i = timingIndex + 1
      continue
    }

    const start = parseTimestamp(arrowSplit[0])
    const end = parseTimestamp(arrowSplit[1].trim().split(/[\s\t]+/)[0])
    if (Number.isNaN(start) || Number.isNaN(end)) {
      i = timingIndex + 1
      continue
    }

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
    const clean = rawText
      .replace(ASS_TAG_RE, "")
      .replace(UNSUPPORTED_HTML_TAG_RE, "")
      .trim()

    if (clean) {
      cues.push(align !== undefined ? { start, end, text: clean, align } : { start, end, text: clean })
    }
  }

  return cues
}

export function shiftTimestamps(text: string, offset: number): string {
  const normalized = text
    .replace(COMMA_DOT_RE, "$1.$2")
    .replace(COMMA_MMSS_RE, "$1.$2")
  if (offset === 0) return normalized

  return normalized.replace(
    /(\d{1,2}:)?(\d{2}):(\d{2})[.,](\d{3})/g,
    (_match, h, m, s, ms) => {
      const hours = h ? parseFloat(h) : 0
      const mins = parseInt(m, 10)
      const secs = parseInt(s, 10)
      const millis = parseInt(ms, 10)
      let totalSeconds = hours * 3600 + mins * 60 + secs + millis / 1000 + offset
      if (totalSeconds < 0) totalSeconds = 0

      const outH = Math.floor(totalSeconds / 3600)
      const outM = Math.floor((totalSeconds % 3600) / 60)
      const outS = Math.floor(totalSeconds % 60)
      const outMs = Math.floor(Math.round((totalSeconds % 1) * 1000))
      const pad = (n: number, len = 2) => String(n).padStart(len, "0")

      return h || outH > 0
        ? `${pad(outH)}:${pad(outM)}:${pad(outS)}.${pad(outMs, 3)}`
        : `${pad(outM)}:${pad(outS)}.${pad(outMs, 3)}`
    }
  )
}
