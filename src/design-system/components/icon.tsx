import type { CSSProperties } from "react"
import { cn } from "@/core/utils"

interface IconProps {
  name: string
  filled?: boolean
  size?: number
  className?: string
  style?: CSSProperties
}

export function Icon({
  name,
  filled = false,
  size = 20,
  className,
  style,
}: IconProps) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "material-symbols-outlined inline-flex shrink-0 items-center justify-center select-none leading-none",
        className
      )}
      style={{
        fontSize: `${size}px`,
        fontVariationSettings: `'FILL' ${filled ? 1 : 0}, 'wght' 400, 'GRAD' 0, 'opsz' 24`,
        ...style,
      }}
    >
      {name}
    </span>
  )
}
