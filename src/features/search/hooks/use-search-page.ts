import { useEffect, useMemo, useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { useNavigate } from "@tanstack/react-router"
import { normalizeMediaItem, type MediaType } from "@/domain/types/media.types"
import { tmdbQueries } from "@/services/tmdb/tmdb.queries"
import { usePreferencesStore } from "@/state/preferences.store"

export interface SearchPageParams {
  initialQuery?: string
  initialType?: MediaType
  initialCountry?: string
  initialGenres?: string
  initialYear?: string
  initialProvider?: number
  initialSort?: string
}

export interface SearchParamPatch {
  q?: string
  type?: "all" | MediaType
  country?: string
  genres?: number[]
  year?: string
  provider?: number | null
  sort?: string
}

export function useSearchPage({
  initialQuery = "",
  initialType,
  initialCountry = "",
  initialGenres = "",
  initialYear = "",
  initialProvider,
  initialSort = "popularity.desc",
}: SearchPageParams) {
  usePreferencesStore((s) => s.language)
  const navigate = useNavigate()
  const [debouncedQuery, setDebouncedQuery] = useState(initialQuery.trim())
  const typeFilter: "all" | MediaType = initialType ?? "all"

  const country = initialCountry
  const genreIds = useMemo(
    () =>
      initialGenres
        ? initialGenres
            .split(",")
            .map((v) => Number(v.trim()))
            .filter((n) => Number.isFinite(n) && n > 0)
        : [],
    [initialGenres]
  )
  const sortBy = initialSort || "popularity.desc"
  const providerId = initialProvider ?? null
  const year = initialYear

  useEffect(() => {
    const trimmed = initialQuery.trim()
    const t = setTimeout(() => setDebouncedQuery(trimmed), trimmed ? 1000 : 0)
    return () => clearTimeout(t)
  }, [initialQuery])

  const discoverMediaType: MediaType = typeFilter === "tv" ? "tv" : "movie"
  const hasDiscoverFilters =
    Boolean(country) ||
    genreIds.length > 0 ||
    providerId !== null ||
    Boolean(year) ||
    sortBy !== "popularity.desc"

  const isSearchingText = debouncedQuery.length >= 2

  const genresQuery = useQuery(tmdbQueries.genres(discoverMediaType))
  const searchQuery = useQuery(tmdbQueries.search(debouncedQuery, 1))
  const discoverQuery = useQuery({
    ...tmdbQueries.discover({
      mediaType: discoverMediaType,
      country: country || undefined,
      genres: genreIds.length > 0 ? genreIds : undefined,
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
        if (
          genreIds.length > 0 &&
          !genreIds.every((id) => i.genreIds.includes(id))
        ) {
          return false
        }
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
    genreIds,
    year,
  ])

  const isLoading = isSearchingText
    ? searchQuery.isFetching
    : hasDiscoverFilters
      ? discoverQuery.isFetching
      : trendingQuery.isLoading

  const updateSearchParams = (patch: SearchParamPatch) => {
    const nextQ = patch.q !== undefined ? patch.q : initialQuery
    const nextType = patch.type !== undefined ? patch.type : typeFilter
    const nextCountry = patch.country !== undefined ? patch.country : country
    const nextGenres = patch.genres !== undefined ? patch.genres : genreIds
    const nextYear = patch.year !== undefined ? patch.year : year
    const nextProvider =
      patch.provider !== undefined ? patch.provider : providerId
    const nextSort = patch.sort !== undefined ? patch.sort : sortBy

    void navigate({
      to: "/search",
      search: {
        ...(nextQ.trim() ? { q: nextQ } : {}),
        ...(nextType !== "all" ? { type: nextType } : {}),
        ...(nextCountry ? { country: nextCountry } : {}),
        ...(nextGenres.length > 0 ? { genres: nextGenres.join(",") } : {}),
        ...(nextYear ? { year: nextYear } : {}),
        ...(nextProvider !== null ? { provider: nextProvider } : {}),
        ...(nextSort && nextSort !== "popularity.desc"
          ? { sort: nextSort }
          : {}),
      },
      replace: true,
    })
  }

  const resetAllFilters = () => {
    void navigate({
      to: "/search",
      search: {},
      replace: true,
    })
  }

  return {
    typeFilter,
    country,
    genreIds,
    year,
    providerId,
    sortBy,
    debouncedQuery,
    genres: genresQuery.data ?? [],
    items,
    isLoading,
    isSearchingText,
    hasDiscoverFilters,
    hasAnyFilter: hasDiscoverFilters || isSearchingText || typeFilter !== "all",
    showTopSearchesList:
      !isSearchingText && !hasDiscoverFilters && typeFilter === "all",
    updateSearchParams,
    resetAllFilters,
  }
}
