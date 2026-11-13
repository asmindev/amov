import { useQuery } from "@tanstack/react-query"
import { getMoviesByGenre } from "@/api/movies.api"
import { queryKeys } from "@/lib/query-keys"

export function useGenreMovies(genreId: string) {
  return useQuery({
    queryKey: queryKeys.movies.byGenre(genreId),
    queryFn: () => getMoviesByGenre(genreId),
  })
}
