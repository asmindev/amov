import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { cn } from "@/core/utils"

export interface FilterOption {
  value: string
  label: string
}

interface FilterSelectProps {
  ariaLabel: string
  value: string
  onValueChange: (value: string) => void
  options: FilterOption[]
  active: boolean
}

export function FilterSelect({
  ariaLabel,
  value,
  onValueChange,
  options,
  active,
}: FilterSelectProps) {
  const selectedLabel =
    options.find((o) => o.value === value)?.label ?? options[0]?.label ?? ""

  return (
    <Select
      value={value}
      onValueChange={(next) => {
        if (next !== null) onValueChange(next)
      }}
    >
      <SelectTrigger
        aria-label={ariaLabel}
        className={cn(
          "h-9 min-w-[130px] rounded-[4px] border border-border px-3 text-xs font-medium tracking-[0.01em] transition sm:text-sm data-[size=default]:h-9",
          active
            ? "border-foreground/50 bg-accent text-foreground dark:bg-accent"
            : "bg-popover text-muted-foreground hover:border-foreground/35 hover:text-foreground dark:bg-popover dark:hover:bg-accent"
        )}
      >
        <SelectValue>{selectedLabel}</SelectValue>
      </SelectTrigger>
      <SelectContent
        align="start"
        className="max-h-72 border-border bg-popover text-popover-foreground"
      >
        {options.map((opt) => (
          <SelectItem
            key={opt.value}
            value={opt.value}
            className="text-xs tracking-[0.01em] sm:text-sm"
          >
            {opt.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
