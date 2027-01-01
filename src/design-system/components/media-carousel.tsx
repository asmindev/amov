import { useRef, type ReactNode } from "react"
import { cn } from "@/core/utils"
import { Icon } from "./icon"

interface MediaCarouselProps {
  title: string
  subtitle?: string
  action?: ReactNode
  children: ReactNode
  isLoading?: boolean
  skeletonCount?: number
  cardWidthClass?: string
  className?: string
}

export function MediaCarousel({
  title,
  subtitle,
  action,
  children,
  isLoading = false,
  skeletonCount = 7,
  cardWidthClass = "w-[155px] sm:w-[178px] md:w-[195px]",
  className,
}: MediaCarouselProps) {
  const scrollerRef = useRef<HTMLDivElement | null>(null)

  const scrollByAmount = (direction: -1 | 1) => {
    const el = scrollerRef.current
    if (!el) return
    const amount = Math.max(320, el.clientWidth * 0.78)
    el.scrollBy({ left: direction * amount, behavior: "smooth" })
  }

  return (
    <section className={cn("relative space-y-3.5", className)}>
      <div className="flex items-end justify-between px-4 sm:px-6 lg:px-10">
        <div>
          <h2 className="font-heading text-lg font-bold tracking-tight text-white sm:text-xl">
            {title}
          </h2>
          {subtitle && (
            <p className="mt-0.5 text-xs text-zinc-400">{subtitle}</p>
          )}
        </div>
        <div className="flex items-center gap-2">
          {action}
          <div className="hidden items-center gap-1.5 sm:flex">
            <button
              type="button"
              aria-label={`Scroll ${title} left`}
              onClick={() => scrollByAmount(-1)}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-white/5 text-zinc-300 ring-1 ring-white/10 transition hover:bg-white/15 hover:text-white"
            >
              <Icon name="chevron_left" size={20} />
            </button>
            <button
              type="button"
              aria-label={`Scroll ${title} right`}
              onClick={() => scrollByAmount(1)}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-white/5 text-zinc-300 ring-1 ring-white/10 transition hover:bg-white/15 hover:text-white"
            >
              <Icon name="chevron_right" size={20} />
            </button>
          </div>
        </div>
      </div>

      <div
        ref={scrollerRef}
        className="no-scrollbar flex snap-x snap-mandatory gap-3.5 overflow-x-auto px-4 pb-2 sm:gap-4 sm:px-6 lg:px-10"
      >
        {isLoading
          ? Array.from({ length: skeletonCount }).map((_, idx) => (
              <div
                key={idx}
                className={cn(
                  "shrink-0 animate-pulse rounded-xl bg-white/[0.06]",
                  cardWidthClass,
                  "aspect-[2/3]"
                )}
              />
            ))
          : children}
      </div>
    </section>
  )
}
