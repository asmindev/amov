export const DISCOVER_COUNTRIES = [
  { code: "US", label: "United States" },
  { code: "ID", label: "Indonesia" },
  { code: "KR", label: "South Korea" },
  { code: "JP", label: "Japan" },
  { code: "TH", label: "Thailand" },
  { code: "GB", label: "United Kingdom" },
  { code: "FR", label: "France" },
  { code: "IN", label: "India" },
  { code: "CN", label: "China" },
  { code: "ES", label: "Spain" },
  { code: "DE", label: "Germany" },
] as const

export const DISCOVER_SORT_OPTIONS = [
  { value: "popularity.desc", label: "Most Popular" },
  { value: "vote_average.desc", label: "Highest Rated" },
  { value: "primary_release_date.desc", label: "Newest Releases" },
  { value: "revenue.desc", label: "Top Grossing" },
] as const

export const STREAM_PROVIDERS = [
  { id: 8, name: "Netflix" },
  { id: 337, name: "Disney+" },
  { id: 119, name: "Prime Video" },
  { id: 350, name: "Apple TV+" },
  { id: 1899, name: "Max" },
] as const

export const TMDB_GENRE_NAMES: Record<number, string> = {
  28: "Action",
  12: "Adventure",
  16: "Animation",
  35: "Comedy",
  80: "Crime",
  99: "Documentary",
  18: "Drama",
  10751: "Family",
  14: "Fantasy",
  36: "History",
  27: "Horror",
  10402: "Music",
  9648: "Mystery",
  10749: "Romance",
  878: "Sci-Fi",
  10770: "TV Movie",
  53: "Thriller",
  10752: "War",
  37: "Western",
  10759: "Action & Adventure",
  10762: "Kids",
  10763: "News",
  10764: "Reality",
  10765: "Sci-Fi & Fantasy",
  10766: "Soap",
  10767: "Talk",
  10768: "War & Politics",
}
