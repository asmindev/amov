import { useRef, type ReactNode } from "react"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/core/utils"
import { Icon } from "./icon"

interface MediaCarouselProps {
  title: string
  children: ReactNode
  isLoading?: boolean
  skeletonCount?: number
  skeletonAspect?: "video" | "poster"
  cardWidthClass?: string
  className?: string
}

export function MediaCarousel({
  title,
  children,
  isLoading = false,
  skeletonCount = 7,
  skeletonAspect = "video",
  cardWidthClass = "w-[210px] sm:w-[240px] lg:w-[270px]",
  className,
}: MediaCarouselProps) {
  const scrollerRef = useRef<HTMLDivElement | null>(null)

  const scrollByAmount = (direction: -1 | 1) => {
    const el = scrollerRef.current
    if (!el) return
    const amount = Math.max(320, el.clientWidth * 0.85)
    el.scrollBy({ left: direction * amount, behavior: "smooth" })
  }

  return (
    <section
      className={cn(
        "group/rail relative z-10 hover:z-40 focus-within:z-40",
        className
      )}
    >
      <div className="mb-3.5 flex items-center gap-3 px-4 sm:px-6 lg:px-[4%]">
        <span
          aria-hidden="true"
          className="h-4 w-1 shrink-0 rounded-full bg-primary shadow-[0_0_10px_rgba(229,9,20,0.55)] sm:h-5"
        />
        <h2 className="shrink-0 text-base leading-snug font-semibold tracking-[0.015em] text-[#f0f0f0] md:text-[22px]">
          {title}
        </h2>
        <Icon
          name="chevron_right"
          size={20}
          className="-ml-1.5 shrink-0 -translate-x-1 text-primary opacity-0 transition-all duration-200 group-hover/rail:translate-x-0 group-hover/rail:opacity-100"
        />
        <div
          aria-hidden="true"
          className="h-px flex-1 bg-gradient-to-r from-white/12 via-white/5 to-transparent"
        />
      </div>

      <div className="relative">
        {/* Left full-height hover arrow */}
        <Button
          type="button"
          variant="ghost"
          aria-label={`Scroll ${title} left`}
          onClick={() => scrollByAmount(-1)}
          className="absolute inset-y-0 left-0 z-30 hidden h-full w-12 rounded-none bg-black/55 text-foreground opacity-0 transition-opacity duration-200 group-hover/rail:opacity-100 hover:bg-black/75 hover:text-foreground md:flex dark:hover:bg-black/75"
        >
          <Icon name="chevron_left" size={32} />
        </Button>

        {/* Right full-height hover arrow */}
        <Button
          type="button"
          variant="ghost"
          aria-label={`Scroll ${title} right`}
          onClick={() => scrollByAmount(1)}
          className="absolute inset-y-0 right-0 z-30 hidden h-full w-12 rounded-none bg-black/55 text-foreground opacity-0 transition-opacity duration-200 group-hover/rail:opacity-100 hover:bg-black/75 hover:text-foreground md:flex dark:hover:bg-black/75"
        >
          <Icon name="chevron_right" size={32} />
        </Button>

        <div
          ref={scrollerRef}
          className="no-scrollbar flex gap-2.5 overflow-x-auto overflow-y-visible px-4 py-2 sm:px-6 lg:px-[4%]"
        >
          {isLoading
            ? Array.from({ length: skeletonCount }).map((_, idx) => (
                <Skeleton
                  key={idx}
                  className={cn(
                    "shrink-0 rounded-[4px] bg-secondary",
                    cardWidthClass,
                    skeletonAspect === "poster" ? "aspect-[2/3]" : "aspect-video"
                  )}
                />
              ))
            : children}
        </div>
      </div>
    </section>
  )
}
