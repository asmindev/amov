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
  ): { q?: string; type?: "movie" | "tv" } => ({
    q: typeof search.q === "string" ? search.q : undefined,
    type:
      search.type === "tv"
        ? "tv"
        : search.type === "movie"
          ? "movie"
          : undefined,
  }),
  component: function SearchRouteComponent() {
    const { q, type } = searchRoute.useSearch()
    return (
      <AsyncBoundary>
        <LazySearch initialQuery={q} initialType={type} />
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
