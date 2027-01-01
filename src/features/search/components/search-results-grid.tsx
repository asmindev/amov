import { Link } from "@tanstack/react-router"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Icon } from "@/design-system/components/icon"
import { getTmdbImageUrl } from "@/domain/helpers/tmdb-image"
import type { NormalizedMedia } from "@/domain/types/media.types"
import { SearchResultCard } from "./search-result-card"

interface SearchResultsGridProps {
  items: NormalizedMedia[]
  isLoading: boolean
  isSearchingText: boolean
  debouncedQuery: string
  showTopSearchesList: boolean
  onResetAll: () => void
}

export function SearchResultsGrid({
  items,
  isLoading,
  isSearchingText,
  debouncedQuery,
  showTopSearchesList,
  onResetAll,
}: SearchResultsGridProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-3 gap-2.5 md:grid-cols-3 md:gap-4 lg:grid-cols-4 lg:gap-5">
        {Array.from({ length: 12 }).map((_, idx) => (
          <Skeleton
            key={idx}
            className="aspect-[2/3] rounded-[6px] bg-secondary md:aspect-video"
          />
        ))}
      </div>
    )
  }

  if (items.length === 0) {
    return (
      <div className="flex min-h-[45vh] flex-col items-center justify-center gap-4 text-center">
        <div className="space-y-2 text-sm text-muted-foreground sm:text-base">
          <p>
            {isSearchingText ? (
              <>
                Your search for{" "}
                <span className="font-medium text-foreground">
                  &ldquo;{debouncedQuery}&rdquo;
                </span>{" "}
                did not have any matches.
              </>
            ) : (
              "No titles match the selected filters."
            )}
          </p>
          <p className="text-xs sm:text-sm">Suggestions:</p>
          <ul className="space-y-1 text-xs sm:text-sm">
            <li>Try different keywords or clear some filters</li>
            <li>Switch between Movies and TV Shows</li>
            <li>Try another country, genre, or year</li>
          </ul>
        </div>
        <Button
          type="button"
          variant="secondary"
          onClick={onResetAll}
          className="mt-1 rounded-[4px] px-4 py-2 text-xs font-medium sm:text-sm"
        >
          Reset All Filters
        </Button>
      </div>
    )
  }

  if (showTopSearchesList) {
    return (
      <>
        {/* Mobile: Netflix "Top Searches" Vertical List */}
        <div className="space-y-2 md:hidden">
          {items.slice(0, 15).map((media) => {
            const thumb = getTmdbImageUrl(
              media.backdropPath || media.posterPath,
              "w300"
            )
            return (
              <Link
                key={`${media.mediaType}-${media.id}`}
                to="/movie/$movieId"
                params={{ movieId: String(media.id) }}
                search={{ type: media.mediaType }}
                className="flex items-center gap-3.5 rounded-[6px] bg-card pr-3.5 transition active:bg-accent"
              >
                <div className="h-[72px] w-[128px] shrink-0 overflow-hidden rounded-l-[6px] bg-secondary">
                  {thumb && (
                    <img
                      src={thumb}
                      alt={media.title}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  )}
                </div>
                <span className="min-w-0 flex-1 truncate text-sm font-medium tracking-[0.01em] text-foreground">
                  {media.title}
                </span>
                <Icon
                  name="play_circle"
                  size={28}
                  className="shrink-0 text-foreground/90"
                />
              </Link>
            )
          })}
        </div>

        {/* Desktop: 16:9 Netflix Pop-Out Grid */}
        <div className="hidden grid-cols-2 gap-4 md:grid md:grid-cols-3 lg:grid-cols-4 lg:gap-5">
          {items.map((media, idx) => (
            <SearchResultCard
              key={`${media.mediaType}-${media.id}`}
              media={media}
              index={idx}
              variant="desktop"
            />
          ))}
        </div>
      </>
    )
  }

  return (
    <>
      {/* Mobile: 3-column Poster Grid */}
      <div className="grid grid-cols-3 gap-2.5 md:hidden">
        {items.map((media, idx) => (
          <SearchResultCard
            key={`${media.mediaType}-${media.id}`}
            media={media}
            index={idx}
            variant="mobile"
          />
        ))}
      </div>

      {/* Desktop: 16:9 Netflix Pop-Out Grid */}
      <div className="hidden grid-cols-2 gap-4 md:grid md:grid-cols-3 lg:grid-cols-4 lg:gap-5">
        {items.map((media, idx) => (
          <SearchResultCard
            key={`${media.mediaType}-${media.id}`}
            media={media}
            index={idx}
            variant="desktop"
          />
        ))}
      </div>
    </>
  )
}
