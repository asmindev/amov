import { useTranslation } from "react-i18next"
import { SearchResultsGrid } from "./components/search-results-grid"
import { SearchToolbar } from "./components/search-toolbar"
import { useSearchPage, type SearchPageParams } from "./hooks/use-search-page"

export function SearchPage(params: SearchPageParams) {
  const { t } = useTranslation()
  const {
    typeFilter,
    country,
    genreIds,
    year,
    providerId,
    sortBy,
    debouncedQuery,
    genres,
    items,
    isLoading,
    isSearchingText,
    hasDiscoverFilters,
    hasAnyFilter,
    showTopSearchesList,
    updateSearchParams,
    resetAllFilters,
  } = useSearchPage(params)

  return (
    <div className="min-h-screen bg-background px-4 pt-20 pb-24 text-foreground sm:px-6 md:pt-28 lg:px-[4%]">
      <SearchToolbar
        query={params.initialQuery ?? ""}
        typeFilter={typeFilter}
        country={country}
        genreIds={genreIds}
        year={year}
        providerId={providerId}
        sortBy={sortBy}
        genres={genres}
        hasAnyFilter={hasAnyFilter}
        onUpdateParams={updateSearchParams}
        onResetAll={resetAllFilters}
      />

      {/* Results Header */}
      <div className="mb-6 flex items-center justify-between gap-4">
        <h1 className="text-lg font-medium tracking-[0.01em] text-muted-foreground sm:text-2xl">
          {isSearchingText ? (
            <>
              {t("search.resultsFor")}{" "}
              <span className="font-bold text-foreground">
                &ldquo;{debouncedQuery}&rdquo;
              </span>
            </>
          ) : hasDiscoverFilters ? (
            <span className="font-medium text-foreground">
              {typeFilter === "tv" ? t("search.typeSeries") : t("search.typeMovies")}
            </span>
          ) : typeFilter === "tv" ? (
            <span className="font-medium text-foreground">
              {t("home.popularSeries")}
            </span>
          ) : typeFilter === "movie" ? (
            <span className="font-medium text-foreground">
              {t("home.trendingNow")}
            </span>
          ) : (
            <span className="font-medium text-foreground">
              {t("search.browseCatalog")}
            </span>
          )}
        </h1>

        {!isLoading && items.length > 0 && (
          <span className="text-xs tracking-[0.02em] text-muted-foreground sm:text-sm">
            {items.length} titles
          </span>
        )}
      </div>

      <SearchResultsGrid
        items={items}
        isLoading={isLoading}
        isSearchingText={isSearchingText}
        debouncedQuery={debouncedQuery}
        showTopSearchesList={showTopSearchesList}
        onResetAll={resetAllFilters}
      />
    </div>
  )
}
