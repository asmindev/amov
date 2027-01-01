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
const LazyDiscover = React.lazy(() =>
  import("@/features/discover/discover-page").then((m) => ({
    default: m.DiscoverPage,
  }))
)
const LazyMovieDetail = React.lazy(() =>
  import("@/features/movie-detail/movie-detail-page").then((m) => ({
    default: m.MovieDetailPage,
  }))
)
const LazyWatchlist = React.lazy(() =>
  import("@/features/watchlist/watchlist-page").then((m) => ({
    default: m.WatchlistPage,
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

const discoverRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/discover",
  validateSearch: (
    search: Record<string, unknown>
  ): {
    genres?: number[]
    country?: string
    type?: "movie" | "tv"
  } => {
    const parseNums = (val: unknown): number[] | undefined => {
      if (!val) return undefined
      if (Array.isArray(val)) return val.map(Number).filter((n) => !Number.isNaN(n))
      if (typeof val === "string") {
        return val
          .split(",")
          .map(Number)
          .filter((n) => !Number.isNaN(n))
      }
      return undefined
    }
    return {
      genres: parseNums(search.genres),
      country: typeof search.country === "string" ? search.country : undefined,
      type: search.type === "tv" ? "tv" : search.type === "movie" ? "movie" : undefined,
    }
  },
  component: function DiscoverRouteComponent() {
    const search = discoverRoute.useSearch()
    return (
      <AsyncBoundary>
        <LazyDiscover
          initialType={search.type}
          initialGenres={search.genres}
          initialCountry={search.country}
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

const watchlistRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/watchlist",
  component: () => (
    <AsyncBoundary>
      <LazyWatchlist />
    </AsyncBoundary>
  ),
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
  discoverRoute,
  movieDetailRoute,
  watchlistRoute,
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
