import { Link } from "@tanstack/react-router"
import { Icon } from "@/design-system/components/icon"
import { MediaCard } from "@/design-system/components/media-card"
import type { NormalizedMedia } from "@/domain/types/media.types"
import { useLibraryStore } from "@/state/library.store"

export function WatchlistPage() {
  const watchlistMap = useLibraryStore((s) => s.watchlist)
  const entries = Object.values(watchlistMap).sort(
    (a, b) => b.addedAt - a.addedAt
  )

  return (
    <div className="mx-auto min-h-screen max-w-[1600px] px-4 pt-24 pb-16 sm:px-6 lg:px-10">
      <div className="mb-8">
        <h1 className="font-heading text-2xl font-black tracking-tight text-white sm:text-3xl">
          My List
        </h1>
        <p className="mt-1 text-sm text-zinc-400">
          {entries.length} saved {entries.length === 1 ? "title" : "titles"}
        </p>
      </div>

      {entries.length === 0 ? (
        <div className="flex min-h-[45vh] flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-white/10 p-8 text-center">
          <Icon name="bookmark_border" size={40} className="text-zinc-500" />
          <p className="text-sm text-zinc-300">Your watchlist is empty.</p>
          <Link
            to="/discover"
            className="mt-1 rounded-lg bg-[#e50914] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#f6121d]"
          >
            Browse Catalog
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
          {entries.map((entry) => {
            const media: NormalizedMedia = {
              id: Number(entry.id),
              mediaType: entry.type,
              title: entry.title || `Title #${entry.id}`,
              originalTitle: entry.title || `Title #${entry.id}`,
              overview: "",
              posterPath: entry.posterPath ?? null,
              backdropPath: null,
              releaseDate: "",
              year: "",
              rating: 0,
              popularity: 100,
              genreIds: [],
            }
            return <MediaCard key={`${entry.type}_${entry.id}`} media={media} />
          })}
        </div>
      )}
    </div>
  )
}
