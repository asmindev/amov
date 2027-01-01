export const typedStorage = {
  getString(key: string, fallback = ""): string {
    if (typeof window === "undefined") return fallback
    try {
      return window.localStorage.getItem(key) ?? fallback
    } catch {
      return fallback
    }
  },

  setString(key: string, value: string): void {
    if (typeof window === "undefined") return
    try {
      window.localStorage.setItem(key, value)
    } catch {
      // ignore quota / privacy mode errors
    }
  },

  getNumber(key: string, fallback: number): number {
    const raw = this.getString(key)
    if (!raw) return fallback
    const n = Number(raw)
    return Number.isFinite(n) ? n : fallback
  },

  getJson<T>(key: string, fallback: T): T {
    const raw = this.getString(key)
    if (!raw) return fallback
    try {
      return JSON.parse(raw) as T
    } catch {
      return fallback
    }
  },

  setJson(key: string, value: unknown): void {
    this.setString(key, JSON.stringify(value))
  },

  remove(key: string): void {
    if (typeof window === "undefined") return
    try {
      window.localStorage.removeItem(key)
    } catch {
      // ignore
    }
  },
}
