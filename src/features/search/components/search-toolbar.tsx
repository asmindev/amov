import { useTranslation } from "react-i18next"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  DISCOVER_COUNTRIES,
  DISCOVER_SORT_OPTIONS,
  STREAM_PROVIDERS,
} from "@/core/constants/media.constants"
import { cn } from "@/core/utils"
import { Icon } from "@/design-system/components/icon"
import type { MediaType, TmdbGenre } from "@/domain/types/media.types"
import { FilterSelect } from "./search-filter-select"
import { GenreMultiSelect } from "./search-genre-multi-select"

const CURRENT_YEAR = new Date().getFullYear()
const YEAR_OPTIONS = Array.from(
  { length: CURRENT_YEAR - 1989 },
  (_, idx) => String(CURRENT_YEAR - idx)
)

interface SearchToolbarProps {
  query: string
  typeFilter: "all" | MediaType
  country: string
  genreIds: number[]
  year: string
  providerId: number | null
  sortBy: string
  genres: TmdbGenre[]
  hasAnyFilter: boolean
  onUpdateParams: (patch: {
    q?: string
    type?: "all" | MediaType
    country?: string
    genres?: number[]
    year?: string
    provider?: number | null
    sort?: string
  }) => void
  onResetAll: () => void
}

export function SearchToolbar({
  query,
  typeFilter,
  country,
  genreIds,
  year,
  providerId,
  sortBy,
  genres,
  hasAnyFilter,
  onUpdateParams,
  onResetAll,
}: SearchToolbarProps) {
  const { t } = useTranslation()
  return (
    <>
      {/* Search Bar */}
      <div className="mb-6">
        <div className="relative flex items-center">
          <Icon
            name="search"
            size={22}
            className="pointer-events-none absolute left-3.5 text-muted-foreground"
          />
          <Input
            value={query}
            onChange={(e) => onUpdateParams({ q: e.target.value })}
            placeholder={t("nav.searchPlaceholder")}
            className="h-12 rounded-[6px] border-border bg-secondary pr-11 pl-11 text-sm tracking-[0.01em] text-foreground placeholder:text-muted-foreground focus-visible:border-foreground/40 focus-visible:ring-0 sm:text-base dark:bg-secondary"
          />
          {query && (
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label={t("nav.clearSearch")}
              onClick={() => onUpdateParams({ q: "" })}
              className="absolute right-2 rounded-full text-muted-foreground hover:text-foreground"
            >
              <Icon name="close" size={18} />
            </Button>
          )}
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="mb-7 flex flex-col gap-4 border-y border-border py-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {(["all", "movie", "tv"] as const).map((itemType) => {
            const isActive = typeFilter === itemType
            return (
              <Button
                key={itemType}
                type="button"
                variant={isActive ? "default" : "secondary"}
                onClick={() => onUpdateParams({ type: itemType, genres: [] })}
                className={cn(
                  "h-9 rounded-[4px] px-4 text-xs font-medium tracking-[0.015em] sm:text-sm",
                  isActive
                    ? "bg-foreground text-background hover:bg-foreground/90"
                    : "border border-border bg-popover text-muted-foreground hover:bg-accent hover:text-foreground"
                )}
              >
                {itemType === "all"
                  ? t("search.typeAll")
                  : itemType === "movie"
                    ? t("search.typeMovies")
                    : t("search.typeSeries")}
              </Button>
            )
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <FilterSelect
            ariaLabel="Filter by country"
            value={country || "all"}
            onValueChange={(v) =>
              onUpdateParams({ country: v === "all" ? "" : v })
            }
            active={Boolean(country)}
            options={[
              { value: "all", label: t("search.allCountries") },
              ...DISCOVER_COUNTRIES.map((c) => ({
                value: c.code,
                label: c.label,
              })),
            ]}
          />

          <GenreMultiSelect
            genres={genres}
            selectedIds={genreIds}
            onChange={(next) => onUpdateParams({ genres: next })}
          />

          <FilterSelect
            ariaLabel="Filter by year"
            value={year || "all"}
            onValueChange={(v) =>
              onUpdateParams({ year: v === "all" ? "" : v })
            }
            active={Boolean(year)}
            options={[
              { value: "all", label: t("search.allYears") },
              ...YEAR_OPTIONS.map((y) => ({ value: y, label: y })),
            ]}
          />

          <FilterSelect
            ariaLabel="Filter by streaming provider"
            value={providerId !== null ? String(providerId) : "all"}
            onValueChange={(v) =>
              onUpdateParams({
                provider: v === "all" ? null : Number(v),
              })
            }
            active={providerId !== null}
            options={[
              { value: "all", label: t("search.allProviders") },
              ...STREAM_PROVIDERS.map((p) => ({
                value: String(p.id),
                label: p.name,
              })),
            ]}
          />

          <FilterSelect
            ariaLabel="Sort results"
            value={sortBy}
            onValueChange={(v) => onUpdateParams({ sort: v })}
            active={sortBy !== "popularity.desc"}
            options={DISCOVER_SORT_OPTIONS.map((s) => ({
              value: s.value,
              label:
                s.value === "popularity.desc"
                  ? t("search.sortPopular")
                  : s.value === "vote_average.desc"
                    ? t("search.sortTopRated")
                    : s.value === "primary_release_date.desc"
                      ? t("search.sortNewest")
                      : s.label,
            }))}
          />

          {hasAnyFilter && (
            <Button
              type="button"
              variant="ghost"
              onClick={onResetAll}
              className="h-9 rounded-[4px] px-3 text-xs font-medium text-muted-foreground hover:text-foreground sm:text-sm"
            >
              <Icon name="restart_alt" size={17} />
              {t("common.reset")}
            </Button>
          )}
        </div>
      </div>
    </>
  )
}
