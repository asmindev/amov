import { Link } from "@tanstack/react-router"

export function Footer() {
  return (
    <footer className="border-t border-white/[0.06] bg-[var(--ds-canvas)] px-4 py-10 text-zinc-500 sm:px-6 lg:px-10">
      <div className="mx-auto flex max-w-[1600px] flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
        <div>
          <span className="font-heading text-base font-bold text-white">
            amov
          </span>
          <p className="mt-1 text-xs text-zinc-500">
            Cinematic streaming interface powered by TMDB &amp; Videasy Decryptor.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-5 text-xs">
          <Link to="/" className="transition hover:text-white">
            Home
          </Link>
          <Link to="/discover" className="transition hover:text-white">
            Discover
          </Link>
          <Link to="/watchlist" className="transition hover:text-white">
            My List
          </Link>
        </div>
      </div>
    </footer>
  )
}
