import { useEffect, useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { useNavigate } from "@tanstack/react-router"
import { STORAGE_KEYS } from "@/core/constants/storage-keys"
import { eventBus } from "@/core/events/event-bus"
import { typedStorage } from "@/core/storage/typed-storage"
import { formatYear } from "@/core/utils"
import { Icon } from "@/design-system/components/icon"
import { getTmdbImageUrl } from "@/domain/helpers/tmdb-image"
import { normalizeMediaItem } from "@/domain/types/media.types"
import { tmdbQueries } from "@/services/tmdb/tmdb.queries"

interface SearchModalProps {
  open: boolean
  onClose: () => void
}

export function SearchModal({ open, onClose }: SearchModalProps) {
  const [query, setQuery] = useState("")
  const [debouncedQuery, setDebouncedQuery] = useState("")
  const [recentSearches, setRecentSearches] = useState<string[]>(() =>
    typedStorage.getJson<string[]>(STORAGE_KEYS.trendingSearches, [])
  )
  const navigate = useNavigate()

  useEffect(() => {
    const t = setTimeout(() => setDebouncedQuery(query.trim()), 250)
    return () => clearTimeout(t)
  }, [query])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [open, onClose])

  const { data, isFetching } = useQuery(tmdbQueries.search(debouncedQuery, 1))

  const items = (data?.results ?? [])
    .filter((r) => r.media_type === "movie" || r.media_type === "tv")
    .slice(0, 12)
    .map((r) => normalizeMediaItem(r))

  if (!open) return null

  const saveRecent = (term: string) => {
    const clean = term.trim()
    if (!clean) return
    const next = [clean, ...recentSearches.filter((x) => x !== clean)].slice(0, 6)
    setRecentSearches(next)
    typedStorage.setJson(STORAGE_KEYS.trendingSearches, next)
  }

  return (
    <div
      className="fixed inset-0 z-[var(--ds-z-modal)] flex items-start justify-center bg-black/80 px-4 pt-16 backdrop-blur-md sm:pt-24"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-2xl border border-white/10 bg-[var(--ds-surface-1)] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-white/[0.08] px-4 py-3.5">
          <Icon name="search" size={20} className="text-zinc-400" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search movies, TV shows..."
            className="w-full bg-transparent text-sm text-white placeholder-zinc-500 outline-none sm:text-base"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="rounded-full p-1 text-zinc-400 hover:bg-white/10 hover:text-white"
            >
              <Icon name="close" size={18} />
            </button>
          )}
        </div>

        <div className="max-h-[65vh] overflow-y-auto p-3">
          {!debouncedQuery && recentSearches.length > 0 && (
            <div className="p-2">
              <p className="mb-2 text-[11px] font-semibold tracking-wider text-zinc-500 uppercase">
                Recent Searches
              </p>
              <div className="flex flex-wrap gap-2">
                {recentSearches.map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => setQuery(term)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-white/[0.06] px-3 py-1.5 text-xs text-zinc-300 transition hover:bg-white/10 hover:text-white"
                  >
                    <Icon name="history" size={14} />
                    {term}
                  </button>
                ))}
              </div>
            </div>
          )}

          {debouncedQuery.length >= 2 && isFetching && (
            <div className="flex items-center justify-center py-10 text-sm text-zinc-400">
              Searching...
            </div>
          )}

          {debouncedQuery.length >= 2 && !isFetching && items.length === 0 && (
            <div className="py-10 text-center text-sm text-zinc-400">
              No results found for &ldquo;{debouncedQuery}&rdquo;
            </div>
          )}

          {items.length > 0 && (
            <div className="space-y-1">
              {items.map((item) => {
                const thumb = getTmdbImageUrl(item.posterPath, "w185")
                return (
                  <button
                    key={`${item.mediaType}-${item.id}`}
                    type="button"
                    onClick={() => {
                      saveRecent(debouncedQuery)
                      eventBus.emit("search:submit", {
                        query: debouncedQuery,
                        resultCount: items.length,
                      })
                      onClose()
                      void navigate({
                        to: "/movie/$movieId",
                        params: { movieId: String(item.id) },
                        search: { type: item.mediaType },
                      })
                    }}
                    className="flex w-full items-center gap-3 rounded-xl p-2 text-left transition hover:bg-white/[0.07]"
                  >
                    <div className="h-14 w-10 shrink-0 overflow-hidden rounded-md bg-[var(--ds-surface-2)]">
                      {thumb ? (
                        <img
                          src={thumb}
                          alt={item.title}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-zinc-600">
                          <Icon name="movie" size={18} />
                        </div>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-white">
                        {item.title}
                      </p>
                      <p className="mt-0.5 text-xs text-zinc-400">
                        {item.mediaType === "tv" ? "TV Series" : "Movie"}
                        {item.releaseDate ? ` • ${formatYear(item.releaseDate)}` : ""}
                        {item.rating > 0 ? ` • ★ ${item.rating.toFixed(1)}` : ""}
                      </p>
                    </div>
                    <Icon name="arrow_forward" size={18} className="text-zinc-500" />
                  </button>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
