import { useTranslation } from "react-i18next"
import { Icon } from "@/design-system/components/icon"
import { getTmdbImageUrl } from "@/domain/helpers/tmdb-image"
import type { TmdbCastMember } from "@/domain/types/media.types"

interface DetailCastSectionProps {
  cast: TmdbCastMember[]
}

export function DetailCastSection({ cast }: DetailCastSectionProps) {
  const { t } = useTranslation()
  if (cast.length === 0) return null

  return (
    <section>
      <h2 className="mb-4 text-xl font-medium tracking-[0.015em] text-white">
        {t("detail.cast")}
      </h2>
      <div className="no-scrollbar flex gap-3.5 overflow-x-auto pb-2">
        {cast.map((member) => {
          const avatar = getTmdbImageUrl(member.profile_path, "w185")
          return (
            <div
              key={member.id}
              className="flex w-28 shrink-0 flex-col items-center rounded-[6px] bg-card p-3 text-center ring-1 ring-white/[0.06] sm:w-32"
            >
              <div className="h-16 w-16 overflow-hidden rounded-full bg-secondary sm:h-20 sm:w-20">
                {avatar ? (
                  <img
                    src={avatar}
                    alt={member.name}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-zinc-500">
                    <Icon name="person" size={28} />
                  </div>
                )}
              </div>
              <p className="mt-2.5 line-clamp-1 w-full text-xs font-medium text-white sm:text-sm">
                {member.name}
              </p>
              {member.character && (
                <p className="mt-0.5 line-clamp-1 w-full text-[11px] text-zinc-400">
                  {member.character}
                </p>
              )}
            </div>
          )
        })}
      </div>
    </section>
  )
}
