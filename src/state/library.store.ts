import { create } from "zustand"
import { STORAGE_KEYS } from "@/core/constants/storage-keys"
import { typedStorage } from "@/core/storage/typed-storage"
import type { WatchProgressRecord } from "@/domain/types/player.types"

const WATCHLIST_KEY = "amov_watchlist"
const PROGRESS_INDEX_KEY = "amov_continue_watching"

export interface WatchlistEntry {
  id: string
  type: "movie" | "tv"
  title?: string
  posterPath?: string | null
  addedAt: number
}

interface LibraryState {
  watchlist: Record<string, WatchlistEntry>
  continueWatching: Record<string, WatchProgressRecord>

  toggleWatchlist: (entry: Omit<WatchlistEntry, "addedAt">) => void
  isInWatchlist: (type: "movie" | "tv", id: string | number) => boolean
  saveProgress: (record: WatchProgressRecord) => void
  getProgress: (
    type: "movie" | "tv",
    id: string | number,
    season?: number,
    episode?: number
  ) => WatchProgressRecord | null
  removeProgress: (key: string) => void
}

function itemKey(type: string, id: string | number): string {
  return `${type}_${id}`
}

function progressKey(
  type: string,
  id: string | number,
  season?: number,
  episode?: number
): string {
  return type === "tv" && season && episode
    ? `${type}_${id}_s${season}_e${episode}`
    : `${type}_${id}`
}

export const useLibraryStore = create<LibraryState>((set, get) => ({
  watchlist: typedStorage.getJson<Record<string, WatchlistEntry>>(WATCHLIST_KEY, {}),
  continueWatching: typedStorage.getJson<Record<string, WatchProgressRecord>>(
    PROGRESS_INDEX_KEY,
    {}
  ),

  toggleWatchlist: (entry) => {
    const key = itemKey(entry.type, entry.id)
    const next = { ...get().watchlist }
    if (next[key]) {
      delete next[key]
    } else {
      next[key] = { ...entry, id: String(entry.id), addedAt: Date.now() }
    }
    typedStorage.setJson(WATCHLIST_KEY, next)
    set({ watchlist: next })
  },

  isInWatchlist: (type, id) => Boolean(get().watchlist[itemKey(type, id)]),

  saveProgress: (record) => {
    const key = progressKey(
      record.mediaType,
      record.mediaId,
      record.season,
      record.episode
    )
    const next = { ...get().continueWatching, [key]: record }
    typedStorage.setJson(PROGRESS_INDEX_KEY, next)
    typedStorage.setString(
      `${STORAGE_KEYS.watchProgressPrefix}${key}`,
      String(Math.floor(record.currentTime))
    )
    set({ continueWatching: next })
  },

  getProgress: (type, id, season, episode) =>
    get().continueWatching[progressKey(type, id, season, episode)] ?? null,

  removeProgress: (key) => {
    const next = { ...get().continueWatching }
    delete next[key]
    typedStorage.setJson(PROGRESS_INDEX_KEY, next)
    set({ continueWatching: next })
  },
}))
