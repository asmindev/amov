import { queryOptions } from "@tanstack/react-query"
import { decryptorService, type FetchSourcesParams } from "./decryptor.service"

export const decryptorKeys = {
  all: ["decryptor"] as const,
  providers: () => [...decryptorKeys.all, "providers"] as const,
  sources: (params: FetchSourcesParams) =>
    [...decryptorKeys.all, "sources", params] as const,
}

export const decryptorQueries = {
  providers: () =>
    queryOptions({
      queryKey: decryptorKeys.providers(),
      queryFn: ({ signal }) => decryptorService.getProviders(signal),
      staleTime: 0,
      gcTime: 0,
    }),

  sources: (params: FetchSourcesParams) =>
    queryOptions({
      queryKey: decryptorKeys.sources(params),
      queryFn: ({ signal }) => decryptorService.getSources(params, signal),
      staleTime: 1000 * 60 * 5,
      retry: false,
    }),
}
