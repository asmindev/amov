import type { TmdbCastMember, TmdbGenre } from "@/domain/types/media.types"

interface DetailAboutSectionProps {
  title: string
  cast: TmdbCastMember[]
  genres: TmdbGenre[]
  maturity: string
}

export function DetailAboutSection({
  title,
  cast,
  genres,
  maturity,
}: DetailAboutSectionProps) {
  return (
    <section className="border-t border-white/10 pt-8 pb-4">
      <h2 className="mb-4 text-xl font-medium tracking-[0.015em] text-white">
        About <span className="font-bold">{title}</span>
      </h2>
      <div className="space-y-2 text-sm leading-relaxed text-zinc-400">
        {cast.length > 0 && (
          <p>
            <span className="text-zinc-500">Cast: </span>
            <span className="text-zinc-200">
              {cast.map((c) => c.name).join(", ")}
            </span>
          </p>
        )}
        {genres.length > 0 && (
          <p>
            <span className="text-zinc-500">Genres: </span>
            <span className="text-zinc-200">
              {genres.map((g) => g.name).join(", ")}
            </span>
          </p>
        )}
        <p>
          <span className="text-zinc-500">Maturity Rating: </span>
          <span className="mr-2 border border-white/35 px-1.5 py-px text-xs text-zinc-200">
            {maturity}
          </span>
          <span className="text-zinc-300">Recommended for ages {maturity}</span>
        </p>
      </div>
    </section>
  )
}
