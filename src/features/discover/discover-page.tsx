import { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import {
  DISCOVER_COUNTRIES,
  DISCOVER_SORT_OPTIONS,
  STREAM_PROVIDERS,
} from "@/core/constants/media.constants"
import { cn } from "@/core/utils"
import { Icon } from "@/design-system/components/icon"
import { MediaCard } from "@/design-system/components/media-card"
import { normalizeMediaItem, type MediaType } from "@/domain/types/media.types"
import { tmdbQueries } from "@/services/tmdb/tmdb.queries"

interface DiscoverPageProps {
  initialType?: MediaType
  initialGenres?: number[]
  initialCountry?: string
}

export function DiscoverPage({
  initialType = "movie",
  initialGenres = [],
  initialCountry = "",
}: DiscoverPageProps) {
  const [mediaType, setMediaType] = useState<MediaType>(initialType)
  const [selectedGenres, setSelectedGenres] = useState<number[]>(initialGenres)
  const [country, setCountry] = useState(initialCountry)
  const [year, setYear] = useState("")
  const [providerId, setProviderId] = useState<number | undefined>(undefined)
  const [sortBy, setSortBy] = useState("popularity.desc")
  const [page, setPage] = useState(1)

  const genresQuery = useQuery(tmdbQueries.genres(mediaType))
  const resultsQuery = useQuery(
    tmdbQueries.discover({
      mediaType,
      page,
      genres: selectedGenres,
      country: country || undefined,
      year: year || undefined,
      providers: providerId ? [providerId] : undefined,
      sortBy,
    })
  )

  const toggleGenre = (id: number) => {
    setPage(1)
    setSelectedGenres((prev) =>
      prev.includes(id) ? prev.filter((g) => g !== id) : [...prev, id]
    )
  }

  const items = (resultsQuery.data?.results ?? []).map((item) =>
    normalizeMediaItem(item, mediaType)
  )
  const totalPages = Math.min(resultsQuery.data?.total_pages ?? 1, 500)

  return (
    <div className="mx-auto min-h-screen max-w-[1600px] px-4 pt-24 pb-16 sm:px-6 lg:px-10">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-black tracking-tight text-white sm:text-3xl">
            Discover Catalog
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Filter movies and series by genre, region, platform, and release year.
          </p>
        </div>

        {/* Movie / TV Switch */}
        <div className="inline-flex rounded-xl bg-[var(--ds-surface-1)] p-1 ring-1 ring-white/10">
          {(["movie", "tv"] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => {
                setMediaType(t)
                setSelectedGenres([])
                setPage(1)
              }}
              className={cn(
                "rounded-lg px-4 py-1.5 text-xs font-semibold transition",
                mediaType === t
                  ? "bg-[#e50914] text-white"
                  : "text-zinc-400 hover:text-white"
              )}
            >
              {t === "movie" ? "Movies" : "TV Series"}
            </button>
          ))}
        </div>
      </div>

      {/* ── Filter Bar ── */}
      <div className="mb-6 space-y-4 rounded-2xl bg-[var(--ds-surface-1)] p-4 ring-1 ring-white/[0.08]">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <select
            value={country}
            onChange={(e) => {
              setCountry(e.target.value)
              setPage(1)
            }}
            className="h-10 rounded-lg border border-white/10 bg-[var(--ds-surface-2)] px-3 text-sm text-white outline-none focus:border-[#e50914]"
          >
            <option value="">All Countries</option>
            {DISCOVER_COUNTRIES.map((c) => (
              <option key={c.code} value={c.code}>
                {c.label}
              </option>
            ))}
          </select>

          <select
            value={providerId ?? ""}
            onChange={(e) => {
              setProviderId(e.target.value ? Number(e.target.value) : undefined)
              setPage(1)
            }}
            className="h-10 rounded-lg border border-white/10 bg-[var(--ds-surface-2)] px-3 text-sm text-white outline-none focus:border-[#e50914]"
          >
            <option value="">All Platforms</option>
            {STREAM_PROVIDERS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>

          <input
            type="number"
            min={1950}
            max={2030}
            placeholder="Release Year (e.g. 2026)"
            value={year}
            onChange={(e) => {
              setYear(e.target.value)
              setPage(1)
            }}
            className="h-10 rounded-lg border border-white/10 bg-[var(--ds-surface-2)] px-3 text-sm text-white placeholder-zinc-500 outline-none focus:border-[#e50914]"
          />

          <select
            value={sortBy}
            onChange={(e) => {
              setSortBy(e.target.value)
              setPage(1)
            }}
            className="h-10 rounded-lg border border-white/10 bg-[var(--ds-surface-2)] px-3 text-sm text-white outline-none focus:border-[#e50914]"
          >
            {DISCOVER_SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        {/* Genre Pills */}
        <div className="flex flex-wrap gap-1.5">
          {(genresQuery.data ?? []).map((g) => {
            const active = selectedGenres.includes(g.id)
            return (
              <button
                key={g.id}
                type="button"
                onClick={() => toggleGenre(g.id)}
                className={cn(
                  "rounded-full px-3 py-1 text-xs font-medium transition",
                  active
                    ? "bg-[#e50914] text-white"
                    : "bg-white/[0.06] text-zinc-300 hover:bg-white/15"
                )}
              >
                {g.name}
              </button>
            )
          })}
        </div>
      </div>

      {/* ── Results Grid ── */}
      {resultsQuery.isLoading ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
          {Array.from({ length: 18 }).map((_, idx) => (
            <div
              key={idx}
              className="aspect-[2/3] animate-pulse rounded-xl bg-white/[0.06]"
            />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="flex min-h-[40vh] flex-col items-center justify-center gap-2 text-center">
          <Icon name="filter_alt_off" size={36} className="text-zinc-500" />
          <p className="text-sm text-zinc-400">
            No titles match the selected filters.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
          {items.map((media) => (
            <MediaCard key={media.id} media={media} />
          ))}
        </div>
      )}

      {/* ── Pagination ── */}
      {totalPages > 1 && (
        <div className="mt-10 flex items-center justify-center gap-3">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="inline-flex items-center gap-1 rounded-lg bg-white/[0.08] px-4 py-2 text-xs font-semibold text-white transition hover:bg-white/15 disabled:opacity-40"
          >
            <Icon name="chevron_left" size={18} />
            Prev
          </button>
          <span className="text-xs font-medium text-zinc-400">
            Page {page} of {totalPages}
          </span>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => p + 1)}
            className="inline-flex items-center gap-1 rounded-lg bg-white/[0.08] px-4 py-2 text-xs font-semibold text-white transition hover:bg-white/15 disabled:opacity-40"
          >
            Next
            <Icon name="chevron_right" size={18} />
          </button>
        </div>
      )}
    </div>
  )
}
