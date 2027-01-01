import { useEffect, useMemo, useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { Link, useNavigate } from "@tanstack/react-router"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import {
  DISCOVER_COUNTRIES,
  DISCOVER_SORT_OPTIONS,
  STREAM_PROVIDERS,
} from "@/core/constants/media.constants"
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

const QUICK_SUGGESTIONS = [
  "Action",
  "Sci-Fi",
  "Thriller",
  "Comedy",
  "Anime",
  "Drama",
]

const CURRENT_YEAR = new Date().getFullYear()
const YEAR_OPTIONS = Array.from(
  { length: CURRENT_YEAR - 1989 },
  (_, idx) => String(CURRENT_YEAR - idx)
)

interface FilterOption {
  value: string
  label: string
}

function FilterSelect({
  ariaLabel,
  value,
  onValueChange,
  options,
  active,
}: {
  ariaLabel: string
  value: string
  onValueChange: (value: string) => void
  options: FilterOption[]
  active: boolean
}) {
  const selectedLabel =
    options.find((o) => o.value === value)?.label ?? options[0]?.label ?? ""

  return (
    <Select
      value={value}
      onValueChange={(next) => {
        if (next !== null) onValueChange(next)
      }}
    >
      <SelectTrigger
        aria-label={ariaLabel}
        className={cn(
          "h-9 min-w-[130px] rounded-[4px] border border-border px-3 text-xs font-medium tracking-[0.01em] transition sm:text-sm data-[size=default]:h-9",
          active
            ? "border-foreground/50 bg-accent text-foreground dark:bg-accent"
            : "bg-popover text-muted-foreground hover:border-foreground/35 hover:text-foreground dark:bg-popover dark:hover:bg-accent"
        )}
      >
        <SelectValue>{selectedLabel}</SelectValue>
      </SelectTrigger>
      <SelectContent
        align="start"
        className="max-h-72 border-border bg-popover text-popover-foreground"
      >
        {options.map((opt) => (
          <SelectItem
            key={opt.value}
            value={opt.value}
            className="text-xs tracking-[0.01em] sm:text-sm"
          >
            {opt.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

export function SearchPage({ initialQuery = "", initialType }: SearchPageProps) {
  const navigate = useNavigate()
  const [debounced, setDebounced] = useState(initialQuery.trim())
  const typeFilter: "all" | MediaType = initialType ?? "all"

  const [country, setCountry] = useState("")
  const [genreId, setGenreId] = useState<number | null>(null)
  const [sortBy, setSortBy] = useState<string>("popularity.desc")
  const [providerId, setProviderId] = useState<number | null>(null)
  const [year, setYear] = useState("")

  useEffect(() => {
    const t = setTimeout(() => setDebounced(initialQuery.trim()), 250)
    return () => clearTimeout(t)
  }, [initialQuery])

  const discoverMediaType: MediaType = typeFilter === "tv" ? "tv" : "movie"
  const hasDiscoverFilters =
    Boolean(country) ||
    genreId !== null ||
    providerId !== null ||
    Boolean(year) ||
    sortBy !== "popularity.desc"

  const isSearchingText = debounced.length >= 2

  const genresQuery = useQuery(tmdbQueries.genres(discoverMediaType))
  const searchQuery = useQuery(tmdbQueries.search(debounced, 1))
  const discoverQuery = useQuery({
    ...tmdbQueries.discover({
      mediaType: discoverMediaType,
      country: country || undefined,
      genres: genreId !== null ? [genreId] : undefined,
      providers: providerId !== null ? [providerId] : undefined,
      year: year || undefined,
      sortBy,
      page: 1,
    }),
    enabled: !isSearchingText && hasDiscoverFilters,
  })
  const trendingQuery = useQuery({
    ...tmdbQueries.trending(typeFilter === "all" ? "all" : typeFilter, 1),
    enabled: !isSearchingText && !hasDiscoverFilters,
  })

  const items = useMemo(() => {
    const rawItems = isSearchingText
      ? searchQuery.data?.results ?? []
      : hasDiscoverFilters
        ? discoverQuery.data?.results ?? []
        : trendingQuery.data?.results ?? []

    return rawItems
      .filter(
        (i) =>
          i.media_type === "movie" || i.media_type === "tv" || !i.media_type
      )
      .map((i) => normalizeMediaItem(i, discoverMediaType))
      .filter((i) => typeFilter === "all" || i.mediaType === typeFilter)
      .filter((i) => {
        if (!isSearchingText) return true
        if (genreId !== null && !i.genreIds.includes(genreId)) return false
        if (year && i.year !== year) return false
        return true
      })
  }, [
    isSearchingText,
    hasDiscoverFilters,
    searchQuery.data?.results,
    discoverQuery.data?.results,
    trendingQuery.data?.results,
    discoverMediaType,
    typeFilter,
    genreId,
    year,
  ])

  const isLoading = isSearchingText
    ? searchQuery.isFetching
    : hasDiscoverFilters
      ? discoverQuery.isFetching
      : trendingQuery.isLoading

  const updateUrlQuery = (
    q: string,
    nextType: "all" | MediaType = typeFilter
  ) => {
    void navigate({
      to: "/search",
      search: {
        ...(q.trim() ? { q } : {}),
        ...(nextType !== "all" ? { type: nextType } : {}),
      },
      replace: true,
    })
  }

  const resetAllFilters = () => {
    setCountry("")
    setGenreId(null)
    setSortBy("popularity.desc")
    setProviderId(null)
    setYear("")
    updateUrlQuery("", "all")
  }

  const showTopSearchesList =
    !isSearchingText && !hasDiscoverFilters && typeFilter === "all"

  return (
    <div className="min-h-screen bg-background px-4 pt-20 pb-24 text-foreground sm:px-6 md:pt-28 lg:px-[4%]">
      {/* Search Bar & Quick Suggestions */}
      <div className="mb-6 space-y-4">
        <div className="relative flex items-center">
          <Icon
            name="search"
            size={22}
            className="pointer-events-none absolute left-3.5 text-muted-foreground"
          />
          <Input
            value={initialQuery}
            onChange={(e) => updateUrlQuery(e.target.value)}
            placeholder="Titles, people, genres..."
            className="h-12 rounded-[6px] border-border bg-secondary pr-11 pl-11 text-sm tracking-[0.01em] text-foreground placeholder:text-muted-foreground focus-visible:border-foreground/40 focus-visible:ring-0 sm:text-base dark:bg-secondary"
          />
          {initialQuery && (
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label="Clear search"
              onClick={() => updateUrlQuery("")}
              className="absolute right-2 rounded-full text-muted-foreground hover:text-foreground"
            >
              <Icon name="close" size={18} />
            </Button>
          )}
        </div>

        {!isSearchingText && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-1 text-xs font-medium tracking-[0.02em] text-muted-foreground">
              Try:
            </span>
            {QUICK_SUGGESTIONS.map((term) => (
              <Button
                key={term}
                type="button"
                variant="secondary"
                size="xs"
                onClick={() => updateUrlQuery(term)}
                className="h-7 rounded-full border border-border bg-card px-3 text-xs font-medium tracking-[0.015em] text-muted-foreground hover:bg-accent hover:text-foreground"
              >
                {term}
              </Button>
            ))}
          </div>
        )}
      </div>

      {/* Filter Toolbar: Type + Country + Genres + Year + Provider + Sort */}
      <div className="mb-7 flex flex-col gap-4 border-y border-border py-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {(["all", "movie", "tv"] as const).map((t) => {
            const isActive = typeFilter === t
            return (
              <Button
                key={t}
                type="button"
                variant={isActive ? "default" : "secondary"}
                onClick={() => {
                  setGenreId(null)
                  updateUrlQuery(initialQuery, t)
                }}
                className={cn(
                  "h-9 rounded-[4px] px-4 text-xs font-medium tracking-[0.015em] sm:text-sm",
                  isActive
                    ? "bg-foreground text-background hover:bg-foreground/90"
                    : "border border-border bg-popover text-muted-foreground hover:bg-accent hover:text-foreground"
                )}
              >
                {t === "all" ? "All" : t === "movie" ? "Movies" : "TV Shows"}
              </Button>
            )
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <FilterSelect
            ariaLabel="Filter by country"
            value={country || "all"}
            onValueChange={(v) => setCountry(v === "all" ? "" : v)}
            active={Boolean(country)}
            options={[
              { value: "all", label: "All Countries" },
              ...DISCOVER_COUNTRIES.map((c) => ({
                value: c.code,
                label: c.label,
              })),
            ]}
          />

          <FilterSelect
            ariaLabel="Filter by genre"
            value={genreId !== null ? String(genreId) : "all"}
            onValueChange={(v) => setGenreId(v === "all" ? null : Number(v))}
            active={genreId !== null}
            options={[
              { value: "all", label: "All Genres" },
              ...(genresQuery.data ?? []).map((g) => ({
                value: String(g.id),
                label: g.name,
              })),
            ]}
          />

          <FilterSelect
            ariaLabel="Filter by year"
            value={year || "all"}
            onValueChange={(v) => setYear(v === "all" ? "" : v)}
            active={Boolean(year)}
            options={[
              { value: "all", label: "All Years" },
              ...YEAR_OPTIONS.map((y) => ({ value: y, label: y })),
            ]}
          />

          <FilterSelect
            ariaLabel="Filter by streaming provider"
            value={providerId !== null ? String(providerId) : "all"}
            onValueChange={(v) =>
              setProviderId(v === "all" ? null : Number(v))
            }
            active={providerId !== null}
            options={[
              { value: "all", label: "All Providers" },
              ...STREAM_PROVIDERS.map((p) => ({
                value: String(p.id),
                label: p.name,
              })),
            ]}
          />

          <FilterSelect
            ariaLabel="Sort results"
            value={sortBy}
            onValueChange={setSortBy}
            active={sortBy !== "popularity.desc"}
            options={DISCOVER_SORT_OPTIONS.map((s) => ({
              value: s.value,
              label: s.label,
            }))}
          />

          {(hasDiscoverFilters || isSearchingText || typeFilter !== "all") && (
            <Button
              type="button"
              variant="ghost"
              onClick={resetAllFilters}
              className="h-9 rounded-[4px] px-3 text-xs font-medium text-muted-foreground hover:text-foreground sm:text-sm"
            >
              <Icon name="restart_alt" size={17} />
              Reset
            </Button>
          )}
        </div>
      </div>

      {/* Results Header */}
      <div className="mb-6 flex items-center justify-between gap-4">
        <h1 className="text-lg font-medium tracking-[0.01em] text-muted-foreground sm:text-2xl">
          {isSearchingText ? (
            <>
              Explore titles related to:{" "}
              <span className="font-bold text-foreground">
                &ldquo;{debounced}&rdquo;
              </span>
            </>
          ) : hasDiscoverFilters ? (
            <span className="font-medium text-foreground">
              Filtered {typeFilter === "tv" ? "TV Shows" : "Movies"}
            </span>
          ) : typeFilter === "tv" ? (
            <span className="font-medium text-foreground">
              Trending TV Shows
            </span>
          ) : typeFilter === "movie" ? (
            <span className="font-medium text-foreground">Trending Movies</span>
          ) : (
            <span className="font-medium text-foreground">Top Searches</span>
          )}
        </h1>

        {!isLoading && items.length > 0 && (
          <span className="text-xs tracking-[0.02em] text-muted-foreground sm:text-sm">
            {items.length} titles
          </span>
        )}
      </div>

      {/* Loading */}
      {isLoading ? (
        <div className="grid grid-cols-3 gap-2.5 md:grid-cols-3 md:gap-4 lg:grid-cols-4 lg:gap-5">
          {Array.from({ length: 12 }).map((_, idx) => (
            <Skeleton
              key={idx}
              className="aspect-[2/3] rounded-[6px] bg-secondary md:aspect-video"
            />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="flex min-h-[45vh] flex-col items-center justify-center gap-4 text-center">
          <div className="space-y-2 text-sm text-muted-foreground sm:text-base">
            <p>
              {isSearchingText ? (
                <>
                  Your search for{" "}
                  <span className="font-medium text-foreground">
                    &ldquo;{debounced}&rdquo;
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
            onClick={resetAllFilters}
            className="mt-1 rounded-[4px] px-4 py-2 text-xs font-medium sm:text-sm"
          >
            Reset All Filters
          </Button>
        </div>
      ) : showTopSearchesList ? (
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

          {/* Desktop: 16:9 Landscape Grid */}
          <div className="hidden grid-cols-2 gap-4 md:grid md:grid-cols-3 lg:grid-cols-4 lg:gap-5">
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
          <div className="grid grid-cols-3 gap-2.5 md:hidden">
            {items.map((media) => (
              <MediaCard
                key={`${media.mediaType}-${media.id}`}
                media={media}
                variant="portrait"
              />
            ))}
          </div>

          {/* Desktop: 16:9 Landscape Grid */}
          <div className="hidden grid-cols-2 gap-4 md:grid md:grid-cols-3 lg:grid-cols-4 lg:gap-5">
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
