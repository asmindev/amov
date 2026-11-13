import { useQuery } from "@tanstack/react-query"
import { getNetflixTvShows } from "@/api/movies.api"
import { queryKeys } from "@/lib/query-keys"

export function useNetflixTv() {
  return useQuery({
    queryKey: queryKeys.movies.netflixTv(),
    queryFn: getNetflixTvShows,
  })
}
