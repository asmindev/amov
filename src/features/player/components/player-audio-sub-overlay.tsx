import { useMemo, useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { cn } from "@/core/utils"
import { Icon } from "@/design-system/components/icon"
import type { AudioTrackItem, StreamSubtitle } from "@/domain/types/player.types"

interface PlayerAudioSubOverlayProps {
  audioTracks: AudioTrackItem[]
  selectedAudio: number
  onSelectAudio: (id: number) => void
  subtitles: StreamSubtitle[]
  selectedSubUrl: string | null
  isFetchingExternalSubs: boolean
  onFetchExternalSubtitles: () => void
  onSelectSubtitle: (url: string | null) => void
  subOffset: number
  onChangeSubOffset: (offset: number) => void
  subSize: number
  onChangeSubSize: (size: number) => void
  subBg: string
  onChangeSubBg: (bg: string) => void
  subBold: boolean
  onChangeSubBold: (bold: boolean) => void
  onResetSubtitleStyle: () => void
  onClose: () => void
}

const SIZE_OPTIONS = [
  { label: "Small (32px)", value: 32 },
  { label: "Medium (42px)", value: 42 },
  { label: "Large (56px)", value: 56 },
] as const

const BG_OPTIONS = [
  { label: "None", value: "transparent" },
  { label: "Soft", value: "rgba(0, 0, 0, 0.45)" },
  { label: "Dark", value: "rgba(0, 0, 0, 0.78)" },
] as const

export function PlayerAudioSubOverlay({
  audioTracks,
  selectedAudio,
  onSelectAudio,
  subtitles,
  selectedSubUrl,
  isFetchingExternalSubs,
  onFetchExternalSubtitles,
  onSelectSubtitle,
  subOffset,
  onChangeSubOffset,
  subSize,
  onChangeSubSize,
  subBg,
  onChangeSubBg,
  subBold,
  onChangeSubBold,
  onResetSubtitleStyle,
  onClose,
}: PlayerAudioSubOverlayProps) {
  const [subQuery, setSubQuery] = useState("")
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>(
    {}
  )

  const groupedSubtitles = useMemo(() => {
    const q = subQuery.trim().toLowerCase()
    const filtered = q
      ? subtitles.filter((s) => {
          const haystack =
            `${s.language} ${s.lang} ${s.label ?? ""} ${s.source ?? ""}`.toLowerCase()
          return haystack.includes(q)
        })
      : subtitles

    const groups = new Map<string, StreamSubtitle[]>()
    for (const sub of filtered) {
      const groupName = (sub.language || sub.lang || "Other").trim()
      const list = groups.get(groupName) ?? []
      list.push(sub)
      groups.set(groupName, list)
    }

    return Array.from(groups.entries()).sort(([a], [b]) => a.localeCompare(b))
  }, [subtitles, subQuery])

  const toggleGroup = (name: string) => {
    setExpandedGroups((prev) => ({
      ...prev,
      [name]: !(prev[name] ?? false),
    }))
  }

  return (
    <div className="absolute right-0 bottom-14 z-40 w-[340px] overflow-hidden rounded-[6px] border border-border bg-popover/95 shadow-2xl backdrop-blur-xl sm:w-[480px]">
      <div className="flex items-center justify-between border-b border-border px-4 py-3">
        <div className="flex items-center gap-2">
          <Icon name="subtitles" size={18} className="text-primary" />
          <p className="text-sm font-medium tracking-[0.01em] text-foreground">
            Audio &amp; Subtitles
          </p>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon-xs"
          aria-label="Close audio and subtitles menu"
          onClick={onClose}
          className="rounded-full text-muted-foreground hover:text-foreground"
        >
          <Icon name="close" size={16} />
        </Button>
      </div>

      <Tabs defaultValue="tracks" className="gap-0">
        <div className="border-b border-border px-4 py-2">
          <TabsList className="h-8 w-full bg-secondary p-0.5">
            <TabsTrigger value="tracks" className="flex-1 text-xs font-medium">
              Tracks
            </TabsTrigger>
            <TabsTrigger value="style" className="flex-1 text-xs font-medium">
              Sync &amp; Style
            </TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="tracks" className="p-4">
          <div
            className={cn(
              "grid gap-5",
              audioTracks.length > 0 ? "sm:grid-cols-2" : "grid-cols-1"
            )}
          >
            {audioTracks.length > 0 && (
              <div>
                <p className="mb-2 text-[11px] font-medium tracking-[0.08em] text-muted-foreground uppercase">
                  Audio
                </p>
                <div className="max-h-64 space-y-1 overflow-y-auto pr-1">
                  {audioTracks.map((t) => {
                    const isSelected = t.id === selectedAudio
                    return (
                      <Button
                        key={t.id}
                        type="button"
                        variant="ghost"
                        onClick={() => onSelectAudio(t.id)}
                        className={cn(
                          "h-8 w-full justify-between rounded-[4px] px-2.5 text-left text-xs",
                          isSelected
                            ? "bg-accent font-medium text-foreground"
                            : "text-zinc-300 hover:bg-accent/60 hover:text-foreground"
                        )}
                      >
                        <span className="truncate">{t.name}</span>
                        {isSelected && (
                          <Icon
                            name="check"
                            size={14}
                            className="text-primary"
                          />
                        )}
                      </Button>
                    )
                  })}
                </div>
              </div>
            )}

            <div className="min-w-0">
              <div className="mb-2 flex items-center justify-between gap-2">
                <p className="text-[11px] font-medium tracking-[0.08em] text-muted-foreground uppercase">
                  Subtitles ({subtitles.length})
                </p>
                <Button
                  type="button"
                  variant="secondary"
                  size="xs"
                  disabled={isFetchingExternalSubs}
                  onClick={onFetchExternalSubtitles}
                  className="h-6 gap-1 rounded-[4px] px-2 text-[11px] font-medium"
                >
                  <Icon
                    name={
                      isFetchingExternalSubs
                        ? "progress_activity"
                        : "cloud_download"
                    }
                    size={13}
                    className={cn(isFetchingExternalSubs && "animate-spin")}
                  />
                  {isFetchingExternalSubs ? "Fetching..." : "Fetch External"}
                </Button>
              </div>

              {/* Subtitle Search Input */}
              <div className="relative mb-2 flex items-center">
                <Icon
                  name="search"
                  size={15}
                  className="pointer-events-none absolute left-2.5 text-muted-foreground"
                />
                <Input
                  value={subQuery}
                  onChange={(e) => setSubQuery(e.target.value)}
                  placeholder="Search country / language..."
                  className="h-8 rounded-[4px] border-border bg-secondary pr-7 pl-8 text-xs text-foreground placeholder:text-muted-foreground focus-visible:border-foreground/40 focus-visible:ring-0 dark:bg-secondary"
                />
                {subQuery && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-xs"
                    aria-label="Clear subtitle search"
                    onClick={() => setSubQuery("")}
                    className="absolute right-1 h-6 w-6 rounded-full text-muted-foreground hover:text-foreground"
                  >
                    <Icon name="close" size={13} />
                  </Button>
                )}
              </div>

              <div className="max-h-56 space-y-1 overflow-y-auto pr-1">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => onSelectSubtitle(null)}
                  className={cn(
                    "h-8 w-full justify-between rounded-[4px] px-2.5 text-left text-xs",
                    !selectedSubUrl
                      ? "bg-accent font-medium text-foreground"
                      : "text-zinc-300 hover:bg-accent/60 hover:text-foreground"
                  )}
                >
                  <span>Off</span>
                  {!selectedSubUrl && (
                    <Icon name="check" size={14} className="text-primary" />
                  )}
                </Button>

                {groupedSubtitles.length === 0 ? (
                  <p className="py-4 text-center text-xs text-muted-foreground">
                    No matching subtitles.
                  </p>
                ) : (
                  groupedSubtitles.map(([groupName, items]) => {
                    const hasActiveSub = items.some(
                      (s) => s.url === selectedSubUrl
                    )
                    const isOpen =
                      Boolean(subQuery.trim()) ||
                      hasActiveSub ||
                      Boolean(expandedGroups[groupName])

                    return (
                      <div key={groupName} className="space-y-0.5">
                        <Button
                          type="button"
                          variant="ghost"
                          onClick={() => toggleGroup(groupName)}
                          className={cn(
                            "h-8 w-full justify-between rounded-[4px] px-2.5 text-xs font-medium",
                            hasActiveSub
                              ? "bg-accent/80 text-foreground"
                              : "text-zinc-200 hover:bg-accent/50 hover:text-foreground"
                          )}
                        >
                          <span className="flex min-w-0 items-center gap-1.5">
                            <Icon
                              name={isOpen ? "expand_more" : "chevron_right"}
                              size={15}
                              className="shrink-0 text-muted-foreground"
                            />
                            <span className="truncate">{groupName}</span>
                          </span>
                          <span className="shrink-0 rounded bg-secondary px-1.5 py-0.5 text-[10px] text-muted-foreground">
                            {items.length}
                          </span>
                        </Button>

                        {isOpen && (
                          <div className="space-y-0.5 pl-4">
                            {items.map((s) => {
                              const isSelected = selectedSubUrl === s.url
                              return (
                                <Button
                                  key={s.url}
                                  type="button"
                                  variant="ghost"
                                  onClick={() => onSelectSubtitle(s.url)}
                                  className={cn(
                                    "h-7 w-full justify-between gap-2 rounded-[4px] px-2 text-left text-[11px]",
                                    isSelected
                                      ? "bg-accent font-medium text-foreground"
                                      : "text-zinc-300 hover:bg-accent/60 hover:text-foreground"
                                  )}
                                >
                                  <span className="truncate">
                                    {s.label || s.language || s.lang}
                                  </span>
                                  {isSelected && (
                                    <Icon
                                      name="check"
                                      size={13}
                                      className="shrink-0 text-primary"
                                    />
                                  )}
                                </Button>
                              )
                            })}
                          </div>
                        )}
                      </div>
                    )
                  })
                )}
              </div>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="style" className="space-y-4 p-4">
          {/* Timing Sync */}
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-foreground">Timing Sync</p>
              <p className="text-[11px] text-muted-foreground">
                Shift subtitle delay
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              <Button
                type="button"
                variant="secondary"
                size="xs"
                onClick={() =>
                  onChangeSubOffset(Number((subOffset - 0.5).toFixed(1)))
                }
                className="h-7 rounded-[4px] px-2.5 text-xs"
              >
                -0.5s
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="xs"
                onClick={() => onChangeSubOffset(0)}
                className="h-7 min-w-12 px-2 text-xs font-medium text-foreground tabular-nums"
              >
                {subOffset > 0 ? `+${subOffset}` : subOffset}s
              </Button>
              <Button
                type="button"
                variant="secondary"
                size="xs"
                onClick={() =>
                  onChangeSubOffset(Number((subOffset + 0.5).toFixed(1)))
                }
                className="h-7 rounded-[4px] px-2.5 text-xs"
              >
                +0.5s
              </Button>
            </div>
          </div>

          {/* Font Size */}
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-foreground">Text Size</p>
            <div className="grid grid-cols-3 gap-2">
              {SIZE_OPTIONS.map((opt) => (
                <Button
                  key={opt.value}
                  type="button"
                  variant={subSize === opt.value ? "default" : "secondary"}
                  size="xs"
                  onClick={() => onChangeSubSize(opt.value)}
                  className={cn(
                    "h-8 rounded-[4px] text-xs font-medium",
                    subSize === opt.value &&
                      "bg-primary text-primary-foreground hover:bg-primary/90"
                  )}
                >
                  {opt.label}
                </Button>
              ))}
            </div>
          </div>

          {/* Background Opacity */}
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-foreground">Background</p>
            <div className="grid grid-cols-3 gap-2">
              {BG_OPTIONS.map((opt) => (
                <Button
                  key={opt.label}
                  type="button"
                  variant={subBg === opt.value ? "default" : "secondary"}
                  size="xs"
                  onClick={() => onChangeSubBg(opt.value)}
                  className={cn(
                    "h-8 rounded-[4px] text-xs font-medium",
                    subBg === opt.value &&
                      "bg-primary text-primary-foreground hover:bg-primary/90"
                  )}
                >
                  {opt.label}
                </Button>
              ))}
            </div>
          </div>

          {/* Bold Toggle */}
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-foreground">Bold Text</p>
              <p className="text-[11px] text-muted-foreground">
                Thicker font weight for better readability
              </p>
            </div>
            <Switch
              aria-label="Toggle bold subtitle text"
              checked={subBold}
              onCheckedChange={onChangeSubBold}
            />
          </div>

          <div className="flex justify-end border-t border-border pt-3">
            <Button
              type="button"
              variant="ghost"
              size="xs"
              onClick={onResetSubtitleStyle}
              className="h-7 gap-1 text-xs text-muted-foreground hover:text-foreground"
            >
              <Icon name="restart_alt" size={15} />
              Reset Default
            </Button>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
