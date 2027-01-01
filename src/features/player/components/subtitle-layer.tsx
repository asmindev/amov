import { memo, type ReactNode } from "react"
import type { ParsedCue } from "@/domain/types/player.types"

interface SubtitleLayerProps {
  cues: ParsedCue[]
  uiVisible: boolean
  subMargin: number
  subFont: string
  subSize: number
  subLineHeight: number
  subBg: string
  subBold: boolean
}

const SAFE_COLOR_RE = /^(?:#[0-9a-fA-F]{3,8}|[a-zA-Z]{2,20})$/
const TAG_TOKEN_RE = /<(\/?)(i|b|u|font)([^>]*)>/gi

function renderFormattedText(input: string): ReactNode {
  const stack: Array<{ tag: string; color?: string; children: ReactNode[] }> = [
    { tag: "root", children: [] },
  ]
  let lastIndex = 0
  let key = 0

  TAG_TOKEN_RE.lastIndex = 0
  let match: RegExpExecArray | null
  while ((match = TAG_TOKEN_RE.exec(input)) !== null) {
    if (match.index > lastIndex) {
      stack[stack.length - 1].children.push(input.slice(lastIndex, match.index))
    }
    lastIndex = TAG_TOKEN_RE.lastIndex
    const isClose = match[1] === "/"
    const tag = match[2].toLowerCase()
    const attrs = match[3] || ""

    if (!isClose) {
      let color: string | undefined
      if (tag === "font") {
        const cm = attrs.match(/color\s*=\s*["']?([^"'\s>]+)["']?/i)
        if (cm && SAFE_COLOR_RE.test(cm[1])) color = cm[1]
      }
      stack.push({ tag, color, children: [] })
    } else if (stack.length > 1) {
      const idx = stack.findLastIndex((n) => n.tag === tag)
      if (idx > 0) {
        while (stack.length > idx) {
          const node = stack.pop()!
          const parent = stack[stack.length - 1]
          const k = key++
          if (node.tag === "i") parent.children.push(<em key={k}>{node.children}</em>)
          else if (node.tag === "b") parent.children.push(<strong key={k}>{node.children}</strong>)
          else if (node.tag === "u") {
            parent.children.push(
              <span key={k} style={{ textDecoration: "underline" }}>
                {node.children}
              </span>
            )
          } else if (node.tag === "font") {
            parent.children.push(
              <span key={k} style={node.color ? { color: node.color } : undefined}>
                {node.children}
              </span>
            )
          }
        }
      }
    }
  }

  if (lastIndex < input.length) {
    stack[stack.length - 1].children.push(input.slice(lastIndex))
  }
  while (stack.length > 1) {
    const node = stack.pop()!
    const parent = stack[stack.length - 1]
    const k = key++
    if (node.tag === "i") parent.children.push(<em key={k}>{node.children}</em>)
    else if (node.tag === "b") parent.children.push(<strong key={k}>{node.children}</strong>)
    else if (node.tag === "u") {
      parent.children.push(
        <span key={k} style={{ textDecoration: "underline" }}>
          {node.children}
        </span>
      )
    } else if (node.tag === "font") {
      parent.children.push(
        <span key={k} style={node.color ? { color: node.color } : undefined}>
          {node.children}
        </span>
      )
    }
  }

  return stack[0].children
}

function alignClass(align?: number): string {
  if (align === 1 || align === 4 || align === 7) return "self-start text-left"
  if (align === 3 || align === 6 || align === 9) return "self-end text-right"
  return "self-center text-center"
}

export const SubtitleLayer = memo(function SubtitleLayer({
  cues,
  uiVisible,
  subMargin,
  subFont,
  subSize,
  subLineHeight,
  subBg,
  subBold,
}: SubtitleLayerProps) {
  if (cues.length === 0) return null

  const topCues = cues.filter((c) => c.align && c.align >= 7)
  const midCues = cues.filter((c) => c.align && c.align >= 4 && c.align <= 6)
  const bottomCues = cues.filter((c) => !c.align || c.align <= 3)

  const renderCue = (cue: ParsedCue, i: number) => (
    <div
      key={i}
      className={`rounded-[4px] px-4 py-1.5 ${alignClass(cue.align)}`}
      style={{
        fontFamily: subFont,
        fontSize: `${subSize}px`,
        lineHeight: subLineHeight,
        backgroundColor: subBg,
        color: "white",
        fontWeight: subBold ? 900 : 700,
        textShadow: "0 2px 6px rgba(0,0,0,0.95), 0 0 3px rgba(0,0,0,0.9)",
        whiteSpace: "pre-wrap",
      }}
    >
      {renderFormattedText(cue.text)}
    </div>
  )

  return (
    <>
      {topCues.length > 0 && (
        <div
          className={`pointer-events-none absolute inset-x-4 z-30 flex flex-col transition-all duration-300 ${
            uiVisible ? "translate-y-[64px]" : "translate-y-0"
          }`}
          style={{ top: `${Math.max(56, subMargin)}px` }}
        >
          {topCues.map(renderCue)}
        </div>
      )}
      {midCues.length > 0 && (
        <div className="pointer-events-none absolute inset-x-4 top-1/2 z-30 flex -translate-y-1/2 flex-col">
          {midCues.map(renderCue)}
        </div>
      )}
      {bottomCues.length > 0 && (
        <div
          className={`pointer-events-none absolute inset-x-4 z-30 flex flex-col transition-all duration-300 ${
            uiVisible ? "-translate-y-24 sm:-translate-y-28" : "translate-y-0"
          }`}
          style={{ bottom: `${subMargin}px` }}
        >
          {bottomCues.map(renderCue)}
        </div>
      )}
    </>
  )
})
