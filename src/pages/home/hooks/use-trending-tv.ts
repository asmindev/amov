import { useQuery } from "@tanstack/react-query"
import { getTrendingTv } from "@/api/movies.api"
import { queryKeys } from "@/lib/query-keys"

export function useTrendingTv() {
  return useQuery({
    queryKey: queryKeys.tv.trending(),
    queryFn: getTrendingTv,
  })
}
