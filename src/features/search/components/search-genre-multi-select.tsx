import { useTranslation } from "react-i18next"
import { Button } from "@/components/ui/button"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { cn } from "@/core/utils"
import { Icon } from "@/design-system/components/icon"

interface GenreMultiSelectProps {
  genres: Array<{ id: number; name: string }>
  selectedIds: number[]
  onChange: (nextIds: number[]) => void
}

export function GenreMultiSelect({
  genres,
  selectedIds,
  onChange,
}: GenreMultiSelectProps) {
  const { t } = useTranslation()
  const toggleGenre = (id: number) => {
    if (selectedIds.includes(id)) {
      onChange(selectedIds.filter((g) => g !== id))
    } else {
      onChange([...selectedIds, id])
    }
  }

  const selectedNames = genres
    .filter((g) => selectedIds.includes(g.id))
    .map((g) => g.name)

  const label =
    selectedNames.length === 0
      ? t("search.allGenres")
      : selectedNames.length === 1
        ? selectedNames[0]
        : `${selectedNames[0]} +${selectedNames.length - 1}`

  const active = selectedIds.length > 0

  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button
            type="button"
            variant="outline"
            aria-label="Filter by genres"
            className={cn(
              "h-9 min-w-[130px] justify-between gap-2 rounded-[4px] border border-border px-3 text-xs font-medium tracking-[0.01em] transition sm:text-sm",
              active
                ? "border-foreground/50 bg-accent text-foreground hover:bg-accent dark:border-foreground/50 dark:bg-accent"
                : "bg-popover text-muted-foreground hover:border-foreground/35 hover:bg-accent hover:text-foreground dark:bg-popover dark:hover:bg-accent"
            )}
          />
        }
      >
        <span className="truncate">{label}</span>
        <Icon
          name="expand_more"
          size={16}
          className="shrink-0 text-muted-foreground"
        />
      </PopoverTrigger>
      <PopoverContent
        align="start"
        className="w-60 border border-border bg-popover p-2 text-popover-foreground"
      >
        <div className="mb-1.5 flex items-center justify-between border-b border-border px-2 pb-1.5">
          <span className="text-xs font-medium text-muted-foreground">
            Select Genres
          </span>
          {active && (
            <Button
              type="button"
              variant="ghost"
              size="xs"
              onClick={() => onChange([])}
              className="h-6 px-1.5 text-[11px] text-muted-foreground hover:text-foreground"
            >
              Clear
            </Button>
          )}
        </div>
        <div className="max-h-64 space-y-0.5 overflow-y-auto pr-1">
          {genres.map((g) => {
            const isSelected = selectedIds.includes(g.id)
            return (
              <Button
                key={g.id}
                type="button"
                variant="ghost"
                onClick={() => toggleGenre(g.id)}
                className={cn(
                  "h-8 w-full justify-between rounded-[4px] px-2 text-xs font-normal sm:text-sm",
                  isSelected
                    ? "bg-accent font-medium text-foreground"
                    : "text-muted-foreground hover:bg-accent/60 hover:text-foreground"
                )}
              >
                <span className="truncate">{g.name}</span>
                <span
                  className={cn(
                    "flex h-4 w-4 shrink-0 items-center justify-center rounded-[3px] border",
                    isSelected
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-muted-foreground/50"
                  )}
                >
                  {isSelected && <Icon name="check" size={12} />}
                </span>
              </Button>
            )
          })}
        </div>
      </PopoverContent>
    </Popover>
  )
}
