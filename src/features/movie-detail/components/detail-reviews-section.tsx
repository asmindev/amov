import { useState } from "react"
import { useTranslation } from "react-i18next"
import { Button } from "@/components/ui/button"

interface ReviewItem {
  id: string
  author: string
  content: string
  created_at?: string
  author_details?: {
    rating?: number | null
  }
}

interface DetailReviewsSectionProps {
  reviews: ReviewItem[]
}

export function DetailReviewsSection({ reviews }: DetailReviewsSectionProps) {
  const { t } = useTranslation()
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({})

  if (reviews.length === 0) return null

  const toggle = (id: string) =>
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }))

  return (
    <section>
      <h2 className="mb-4 text-xl font-medium tracking-[0.015em] text-white">
        {t("detail.reviews")}
      </h2>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {reviews.map((rev) => {
          const isExpanded = Boolean(expandedIds[rev.id])
          const rating = rev.author_details?.rating
          const dateLabel = rev.created_at
            ? new Date(rev.created_at).toLocaleDateString("en-US", {
                year: "numeric",
                month: "short",
                day: "numeric",
              })
            : null

          return (
            <article
              key={rev.id}
              className="flex flex-col justify-between rounded-[6px] bg-card p-4 ring-1 ring-white/[0.06]"
            >
              <div>
                <div className="mb-2.5 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-foreground">
                      {rev.author}
                    </p>
                    {dateLabel && (
                      <p className="text-[11px] text-muted-foreground">
                        {dateLabel}
                      </p>
                    )}
                  </div>
                  {rating !== null && rating !== undefined && (
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-[4px] bg-secondary px-2 py-0.5 text-xs font-medium text-foreground">
                      <span className="text-yellow-400">★</span> {rating}/10
                    </span>
                  )}
                </div>

                <p
                  className={
                    isExpanded
                      ? "text-xs leading-relaxed text-zinc-300 sm:text-sm"
                      : "line-clamp-4 text-xs leading-relaxed text-zinc-300 sm:text-sm"
                  }
                >
                  {rev.content}
                </p>
              </div>

              {rev.content.length > 220 && (
                <Button
                  type="button"
                  variant="ghost"
                  size="xs"
                  onClick={() => toggle(rev.id)}
                  className="mt-2.5 h-6 self-start px-0 text-xs font-medium text-muted-foreground hover:bg-transparent hover:text-foreground"
                >
                  {isExpanded ? "Show less" : "Read more"}
                </Button>
              )}
            </article>
          )
        })}
      </div>
    </section>
  )
}
