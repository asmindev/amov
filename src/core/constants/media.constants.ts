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
