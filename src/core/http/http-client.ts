import { API_CONFIG } from "@/core/config/api.config"
import { APP_CONFIG } from "@/core/config/app.config"
import { STORAGE_KEYS } from "@/core/constants/storage-keys"
import { AppError } from "@/core/errors/app-error"
import { typedStorage } from "@/core/storage/typed-storage"
import { toTmdbLang } from "@/i18n"

export interface HttpRequestOptions {
  method?: "GET" | "POST" | "PUT" | "DELETE"
  headers?: Record<string, string>
  params?: Record<string, string | number | boolean | undefined>
  body?: unknown
  timeoutMs?: number
  signal?: AbortSignal
}

export async function httpJson<T>(
  url: string,
  options: HttpRequestOptions = {}
): Promise<T> {
  const {
    method = "GET",
    headers = {},
    params,
    body,
    timeoutMs = API_CONFIG.defaultTimeoutMs,
    signal,
  } = options

  const target = new URL(url)
  if (params) {
    for (const [k, v] of Object.entries(params)) {
      if (v !== undefined && v !== "") {
        target.searchParams.set(k, String(v))
      }
    }
  }

  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs)
  const onExternalAbort = () => controller.abort()
  signal?.addEventListener("abort", onExternalAbort, { once: true })

  try {
    const res = await fetch(target.toString(), {
      method,
      headers: {
        Accept: "application/json",
        ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
        ...headers,
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    })

    if (!res.ok) {
      const text = await res.text().catch(() => "")
      const kind =
        res.status === 404
          ? "not_found"
          : res.status === 401 || res.status === 403
            ? "auth"
            : "network"
      throw new AppError(`HTTP ${res.status}: ${res.statusText}`, kind, {
        status: res.status,
        details: text,
      })
    }

    return (await res.json()) as T
  } catch (err) {
    if (err instanceof AppError) throw err
    if ((err as Error)?.name === "AbortError") {
      throw new AppError("Request timed out or aborted", "timeout", { cause: err })
    }
    throw new AppError("Network request failed", "network", { cause: err })
  } finally {
    clearTimeout(timeoutId)
    signal?.removeEventListener("abort", onExternalAbort)
  }
}

export async function tmdbGet<T>(
  path: string,
  params?: Record<string, string | number | boolean | undefined>,
  signal?: AbortSignal
): Promise<T> {
  const base = API_CONFIG.tmdbBaseUrl.endsWith("/")
    ? API_CONFIG.tmdbBaseUrl
    : `${API_CONFIG.tmdbBaseUrl}/`
  const cleanPath = path.startsWith("/") ? path.slice(1) : path
  const url = new URL(cleanPath, base)
  const lang = toTmdbLang(
    typedStorage.getString(STORAGE_KEYS.appLanguage, APP_CONFIG.defaultLanguage)
  )

  return httpJson<T>(url.toString(), {
    params: {
      language: lang,
      ...params,
    },
    headers: {
      Authorization: `Bearer ${API_CONFIG.tmdbToken}`,
    },
    signal,
  })
}
