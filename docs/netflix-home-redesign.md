# AMOV Netflix-Style Home & Navbar Redesign

## Understanding Summary
- **Goal:** Redesign the `amov` Home page and Navbar/Navigation into a Netflix-grade experience while preserving the `amov` brand identity.
- **Desktop:** Full-width sticky transparent-to-solid `#141414` navbar (*Home, TV Shows, Movies, New & Popular, My List*, inline search + `⌘K`, profile), full-bleed Hero Billboard overlapping the first row, tight horizontal carousel rows with Top 10 SVG numbering and desktop hover preview, and a Quick-View Modal on card / "More Info" click.
- **Mobile:** Compact top navbar + quick filter chips (*TV Shows, Movies, Categories*) on Home, framed vertical hero poster card, and preserved `bottom-nav`.
- **Catalog:** Expand Home rows with *Continue Watching*, *Top 10*, *Netflix Originals* (Movie & TV), *Trending TV Shows*, *Top Rated*, and curated genre rows.
- **Non-Goals:** `/discover`, `/watchlist`, `/$type/$id`, `/$type/$id/netflix`, and `/admin` pages are out of scope for this phase.

## Assumptions & NFRs
- All TMDB calls remain in `src/api/` with query keys centralized in `src/lib/query-keys.ts`.
- Below-the-fold / genre rows use TanStack Query caching and isolated loading/empty/error states so one failed row never blocks the page.
- Strict compliance with `AGENTS.md`: kebab-case filenames, no semicolons, double quotes, `import type`, no cross-page imports, passing `typecheck`, `lint`, and `build`.

## Decision Log
1. **Architecture — Opsi 1 (Modular Home Rows + Shared Quick-View Modal):** Chosen over minimal CSS-only tweaks (too shallow) and a full SPA tab replacement of `/discover` (over-engineered, duplicates `/discover`).
2. **Navigation Mapping:** Navbar links (*TV Shows, Movies, New & Popular, My List*) route to existing `/discover` (with search params) and `/watchlist` routes to avoid duplicating browse pages.
3. **Quick-View Modal Placement:** Placed in `src/components/quick-view-modal.tsx` using `src/hooks/use-movie-details.ts` and `src/components/ui/dialog.tsx` / `sheet.tsx` so Home never imports from `src/pages/movie-detail/`.
4. **Media Card Interaction:** Cards on Home accept an optional `onQuickView` callback so clicking opens Quick-View Modal without breaking `MovieCard` navigation on `/discover` and `/watchlist`.
