import { useState, useEffect, useMemo } from "react"
import { useQuery } from "@tanstack/react-query"
import {
  fetchDecryptedSources,
  fetchDecryptorProviders,
} from "@/api/decryptor.api"
import type { DecryptorResult } from "@/api/decryptor.api"
import { DEFAULT_DECRYPTOR_PROVIDERS } from "@/lib/config"
import type { DecryptorProvider } from "@/lib/config"
import { queryKeys } from "@/lib/query-keys"

interface UseSourcesParams {
  tmdbId: string
  title: string
  originalTitle?: string
  englishTitle?: string
  year: string
  mediaType: "movie" | "tv"
  imdbId?: string
  season?: number
  episode?: number
}

interface UseSourcesReturn {
  data: DecryptorResult | undefined
  isPending: boolean
  isError: boolean
  error: Error | null
  provider: DecryptorProvider
  providerIndex: number
  setProviderIndex: (index: number) => void
  allProviders: readonly string[]
  refetch: () => Promise<unknown>
}

export function useSources(params: UseSourcesParams): UseSourcesReturn {
  const providersQuery = useQuery({
    queryKey: queryKeys.decryptor.providers(),
    queryFn: fetchDecryptorProviders,
    staleTime: 1000 * 60 * 60, // 1 hour cache
    gcTime: 1000 * 60 * 60 * 24,
  })

  const allProviders = useMemo(() => {
    return providersQuery.data && providersQuery.data.length > 0
      ? providersQuery.data
      : DEFAULT_DECRYPTOR_PROVIDERS
  }, [providersQuery.data])

  const [providerIndex, setProviderIndex] = useState(0)

  // Clamp providerIndex if provider list shrinks
  const safeIndex =
    providerIndex < allProviders.length ? providerIndex : 0
  const provider = allProviders[safeIndex] || "VidSrc"

  const enabled = !!params.tmdbId && !!provider

  const queryKey = [
    ...queryKeys.decryptor.sources(params.tmdbId, provider),
    params.imdbId,
    params.season,
    params.episode,
    params.englishTitle,
  ]

  const query = useQuery({
    queryKey,
    queryFn: () =>
      fetchDecryptedSources({
        ...params,
        provider,
      }),
    retry: false, // Manual fallback via providerIndex
    enabled,
  })

  // Auto-fallback: if current provider errors, try next
  // Guard with failureCount to avoid racing on stale isError
  // when providerIndex changes and the new query hasn't settled.
  useEffect(() => {
    if (
      query.isError &&
      query.failureCount > 0 &&
      safeIndex < allProviders.length - 1
    ) {
      const timer = setTimeout(() => {
        setProviderIndex((i) => i + 1)
      }, 800)
      return () => clearTimeout(timer)
    }
  }, [query.isError, query.failureCount, safeIndex, allProviders.length])

  return {
    data: query.data,
    // isFetching = true only when actively loading, not when disabled
    isPending:
      enabled &&
      (query.isFetching || query.isLoading || providersQuery.isLoading),
    isError: query.isError && safeIndex >= allProviders.length - 1,
    error: query.error,
    provider,
    providerIndex: safeIndex,
    setProviderIndex,
    allProviders,
    refetch: query.refetch,
  }
}

