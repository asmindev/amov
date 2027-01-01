import { Button } from "@/components/ui/button"
import { cn } from "@/core/utils"
import { toI18nLang, type AppLanguage } from "@/i18n"
import { usePreferencesStore } from "@/state/preferences.store"

interface LanguageSwitcherProps {
  className?: string
}

const LANGS: { code: AppLanguage; label: string }[] = [
  { code: "en", label: "EN" },
  { code: "id", label: "ID" },
]

export function LanguageSwitcher({ className }: LanguageSwitcherProps) {
  const language = usePreferencesStore((s) => s.language)
  const setLanguage = usePreferencesStore((s) => s.setLanguage)
  const active = toI18nLang(language)

  return (
    <div
      role="group"
      aria-label="Language selector"
      className={cn(
        "inline-flex items-center rounded-[4px] border border-white/15 bg-black/50 p-0.5 backdrop-blur-sm",
        className
      )}
    >
      {LANGS.map((item) => {
        const isSelected = active === item.code
        return (
          <Button
            key={item.code}
            type="button"
            variant="ghost"
            size="xs"
            aria-pressed={isSelected}
            onClick={() => setLanguage(item.code)}
            className={cn(
              "h-6 rounded-[3px] px-2 text-[11px] font-semibold tracking-wide transition-colors",
              isSelected
                ? "bg-primary text-white hover:bg-primary/90 hover:text-white"
                : "text-zinc-400 hover:bg-white/10 hover:text-white"
            )}
          >
            {item.label}
          </Button>
        )
      })}
    </div>
  )
}
