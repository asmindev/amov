import { useEffect, useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { Link, useNavigate } from "@tanstack/react-router"
import { cn } from "@/core/utils"
import { Icon } from "@/design-system/components/icon"
import { MediaCard } from "@/design-system/components/media-card"
import { getTmdbImageUrl } from "@/domain/helpers/tmdb-image"
import { normalizeMediaItem, type MediaType } from "@/domain/types/media.types"
import { tmdbQueries } from "@/services/tmdb/tmdb.queries"

interface SearchPageProps {
  initialQuery?: string
  initialType?: MediaType
}

export function SearchPage({ initialQuery = "", initialType }: SearchPageProps) {
  const navigate = useNavigate()
  const [debounced, setDebounced] = useState(initialQuery.trim())
  const typeFilter: "all" | MediaType = initialType ?? "all"

  useEffect(() => {
    const t = setTimeout(() => setDebounced(initialQuery.trim()), 250)
    return () => clearTimeout(t)
  }, [initialQuery])

  const searchQuery = useQuery(tmdbQueries.search(debounced, 1))
  const trendingQuery = useQuery(
    tmdbQueries.trending(typeFilter === "all" ? "all" : typeFilter, 1)
  )

  const rawItems = debounced.length >= 2
    ? searchQuery.data?.results ?? []
    : trendingQuery.data?.results ?? []

  const items = rawItems
    .filter((i) => i.media_type === "movie" || i.media_type === "tv" || !i.media_type)
    .map((i) =>
      normalizeMediaItem(i, typeFilter === "tv" ? "tv" : "movie")
    )
    .filter((i) => typeFilter === "all" || i.mediaType === typeFilter)

  const isLoading =
    debounced.length >= 2 ? searchQuery.isFetching : trendingQuery.isLoading

  const updateUrlQuery = (q: string, nextType: "all" | MediaType = typeFilter) => {
    void navigate({
      to: "/search",
      search: {
        ...(q.trim() ? { q } : {}),
        ...(nextType !== "all" ? { type: nextType } : {}),
      },
      replace: true,
    })
  }

  return (
    <div className="min-h-screen bg-[#141414] px-4 pt-20 pb-20 sm:px-6 lg:px-[4%] md:pt-24">
      {/* Mobile Sticky Search Input */}
      <div className="mb-5 md:hidden">
        <div className="flex h-11 items-center gap-2.5 rounded-[4px] bg-[#2a2a2a] px-3">
          <Icon name="search" size={20} className="text-zinc-400" />
          <input
            value={initialQuery}
            onChange={(e) => updateUrlQuery(e.target.value)}
            placeholder="Search for a show, movie, genre..."
            className="w-full bg-transparent text-sm text-white placeholder-zinc-400 outline-none"
          />
          {initialQuery && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => updateUrlQuery("")}
              className="text-zinc-400 hover:text-white"
            >
              <Icon name="close" size={18} />
            </button>
          )}
        </div>
      </div>

      {/* Header & Type Filter */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-base font-medium text-[#b3b3b3] sm:text-xl">
          {debounced.length >= 2 ? (
            <>
              Explore titles related to:{" "}
              <span className="font-semibold text-white">
                &ldquo;{debounced}&rdquo;
              </span>
            </>
          ) : typeFilter === "tv" ? (
            <span className="font-semibold text-white">TV Shows</span>
          ) : typeFilter === "movie" ? (
            <span className="font-semibold text-white">Movies</span>
          ) : (
            <span className="font-semibold text-white">Top Searches</span>
          )}
        </h1>

        <div className="flex items-center gap-2">
          {(["all", "movie", "tv"] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => updateUrlQuery(initialQuery, t)}
              className={cn(
                "rounded-full px-3.5 py-1 text-xs font-medium transition",
                typeFilter === t
                  ? "bg-white text-black"
                  : "bg-[#232323] text-zinc-300 hover:bg-[#333]"
              )}
            >
              {t === "all" ? "All" : t === "movie" ? "Movies" : "TV Shows"}
            </button>
          ))}
        </div>
      </div>

      {/* Loading */}
      {isLoading ? (
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
          {Array.from({ length: 18 }).map((_, idx) => (
            <div
              key={idx}
              className="aspect-[2/3] animate-pulse rounded-[4px] bg-[#232323] md:aspect-video"
            />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="flex min-h-[45vh] flex-col items-center justify-center gap-2 text-center">
          <p className="text-base text-zinc-300">
            Your search for &ldquo;{debounced}&rdquo; did not have any matches.
          </p>
          <p className="text-xs text-zinc-500">
            Try different keywords or browse Movies / TV Shows.
          </p>
        </div>
      ) : debounced.length < 2 && typeFilter === "all" ? (
        <>
          {/* Mobile: Netflix "Top Searches" Vertical List */}
          <div className="space-y-1.5 md:hidden">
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
                  className="flex items-center gap-3 rounded-[4px] bg-[#1c1c1c] pr-3 transition active:bg-[#2a2a2a]"
                >
                  <div className="h-[68px] w-[120px] shrink-0 overflow-hidden rounded-l-[4px] bg-[#232323]">
                    {thumb && (
                      <img
                        src={thumb}
                        alt={media.title}
                        className="h-full w-full object-cover"
                      />
                    )}
                  </div>
                  <span className="min-w-0 flex-1 truncate text-sm font-medium text-white">
                    {media.title}
                  </span>
                  <Icon
                    name="play_circle"
                    size={28}
                    className="shrink-0 text-white/90"
                  />
                </Link>
              )
            })}
          </div>

          {/* Desktop: 16:9 Landscape Grid */}
          <div className="hidden grid-cols-3 gap-x-1.5 gap-y-8 md:grid lg:grid-cols-4 xl:grid-cols-5">
            {items.map((media) => (
              <MediaCard
                key={`${media.mediaType}-${media.id}`}
                media={media}
                variant="landscape"
                inlineExpand={false}
              />
            ))}
          </div>
        </>
      ) : (
        <>
          {/* Mobile: 3-column Poster Grid */}
          <div className="grid grid-cols-3 gap-2 md:hidden">
            {items.map((media) => (
              <MediaCard
                key={`${media.mediaType}-${media.id}`}
                media={media}
                variant="portrait"
              />
            ))}
          </div>

          {/* Desktop: 16:9 Landscape Grid */}
          <div className="hidden grid-cols-3 gap-x-1.5 gap-y-8 md:grid lg:grid-cols-4 xl:grid-cols-5">
            {items.map((media) => (
              <MediaCard
                key={`${media.mediaType}-${media.id}`}
                media={media}
                variant="landscape"
                inlineExpand={false}
              />
            ))}
          </div>
        </>
      )}
    </div>
  )
}
