import React from "react"
import {
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router"
import { AsyncBoundary } from "@/design-system/components/async-boundary"
import { AppShell } from "@/shared/layout/app-shell"

const rootRoute = createRootRoute({
  component: AppShell,
})

const LazyHome = React.lazy(() =>
  import("@/features/home/home-page").then((m) => ({ default: m.HomePage }))
)
const LazySearch = React.lazy(() =>
  import("@/features/search/search-page").then((m) => ({
    default: m.SearchPage,
  }))
)
const LazyMovieDetail = React.lazy(() =>
  import("@/features/movie-detail/movie-detail-page").then((m) => ({
    default: m.MovieDetailPage,
  }))
)
const LazyPlayer = React.lazy(() =>
  import("@/features/player/player-page").then((m) => ({
    default: m.PlayerPage,
  }))
)
const LazyAdmin = React.lazy(() => import("@/features/admin/index.tsx"))

const homeRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: () => (
    <AsyncBoundary>
      <LazyHome />
    </AsyncBoundary>
  ),
})

const searchRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/search",
  validateSearch: (
    search: Record<string, unknown>
  ): {
    q?: string
    type?: "movie" | "tv"
    country?: string
    genres?: string
    year?: string
    provider?: number
    sort?: string
  } => ({
    q: typeof search.q === "string" && search.q ? search.q : undefined,
    type:
      search.type === "tv"
        ? "tv"
        : search.type === "movie"
          ? "movie"
          : undefined,
    country:
      typeof search.country === "string" && search.country
        ? search.country
        : undefined,
    genres:
      typeof search.genres === "string" && search.genres
        ? search.genres
        : undefined,
    year:
      typeof search.year === "string" && search.year ? search.year : undefined,
    provider:
      typeof search.provider === "number"
        ? search.provider
        : typeof search.provider === "string" &&
            !Number.isNaN(Number(search.provider)) &&
            search.provider.trim() !== ""
          ? Number(search.provider)
          : undefined,
    sort:
      typeof search.sort === "string" && search.sort ? search.sort : undefined,
  }),
  component: function SearchRouteComponent() {
    const { q, type, country, genres, year, provider, sort } =
      searchRoute.useSearch()
    return (
      <AsyncBoundary>
        <LazySearch
          initialQuery={q}
          initialType={type}
          initialCountry={country}
          initialGenres={genres}
          initialYear={year}
          initialProvider={provider}
          initialSort={sort}
        />
      </AsyncBoundary>
    )
  },
})

const movieDetailRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/movie/$movieId",
  validateSearch: (
    search: Record<string, unknown>
  ): { type?: "movie" | "tv" } => ({
    type: search.type === "tv" ? "tv" : "movie",
  }),
  component: function MovieDetailRouteComponent() {
    const { movieId } = movieDetailRoute.useParams()
    const { type } = movieDetailRoute.useSearch()
    return (
      <AsyncBoundary>
        <LazyMovieDetail mediaId={movieId} mediaType={type ?? "movie"} />
      </AsyncBoundary>
    )
  },
})

const watchRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/watch/$mediaType/$id",
  parseParams: (params) => ({
    mediaType: params.mediaType === "tv" ? ("tv" as const) : ("movie" as const),
    id: params.id,
  }),
  validateSearch: (
    search: Record<string, unknown>
  ): { s?: number; e?: number } => ({
    s: search.s ? Number(search.s) : undefined,
    e: search.e ? Number(search.e) : undefined,
  }),
  component: function WatchRouteComponent() {
    const { mediaType, id } = watchRoute.useParams()
    const { s, e } = watchRoute.useSearch()
    return (
      <AsyncBoundary>
        <LazyPlayer mediaType={mediaType} id={id} season={s} episode={e} />
      </AsyncBoundary>
    )
  },
})

const adminRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/admin",
  component: () => (
    <AsyncBoundary>
      <LazyAdmin />
    </AsyncBoundary>
  ),
})

const routeTree = rootRoute.addChildren([
  homeRoute,
  searchRoute,
  movieDetailRoute,
  watchRoute,
  adminRoute,
])

export const router = createRouter({
  routeTree,
  basepath: import.meta.env.BASE_URL,
})

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router
  }
}
