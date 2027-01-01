type Listener<T> = (payload: T) => void

export type AppEventMap = {
  "player:play": { mediaId: string; title: string; provider: string }
  "player:error": { mediaId: string; provider: string; message: string }
  "media:select": { mediaId: string; mediaType: "movie" | "tv"; title: string }
  "search:submit": { query: string; resultCount: number }
}

class TypedEventBus<Events extends Record<string, unknown>> {
  private listeners = new Map<keyof Events, Set<Listener<never>>>()

  on<K extends keyof Events>(event: K, listener: Listener<Events[K]>): () => void {
    const set = this.listeners.get(event) ?? new Set()
    set.add(listener as Listener<never>)
    this.listeners.set(event, set)
    return () => {
      set.delete(listener as Listener<never>)
    }
  }

  emit<K extends keyof Events>(event: K, payload: Events[K]): void {
    const set = this.listeners.get(event)
    if (!set) return
    for (const listener of set) {
      try {
        ;(listener as Listener<Events[K]>)(payload)
      } catch (err) {
        console.error(`[EventBus] Error in listener for ${String(event)}:`, err)
      }
    }
  }
}

export const eventBus = new TypedEventBus<AppEventMap>()
