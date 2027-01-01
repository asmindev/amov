import { useMemo, useState } from "react"
import { useTranslation } from "react-i18next"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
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
  { labelKey: "player.sizeSmall", value: 32 },
  { labelKey: "player.sizeMedium", value: 42 },
  { labelKey: "player.sizeLarge", value: 56 },
] as const

const BG_OPTIONS = [
  { labelKey: "player.bgNone", value: "transparent" },
  { labelKey: "player.bgSoft", value: "rgba(0, 0, 0, 0.45)" },
  { labelKey: "player.bgDark", value: "rgba(0, 0, 0, 0.78)" },
] as const

function getSubtitleGroupName(sub: StreamSubtitle): string {
  const raw = (sub.language || sub.lang || "Other").trim()
  const withoutProvider = raw.replace(/^[A-Za-z0-9_.-]+\s+-\s+/, "").trim()
  const baseLang = withoutProvider
    .replace(/\s+(?:SDH|Forced|Dub|CC|HI)$/i, "")
    .trim()
  return baseLang || withoutProvider || raw
}

function formatSubtitleItemTitle(sub: StreamSubtitle, groupName: string): string {
  const raw = (sub.label || sub.language || sub.lang || "").trim()
  if (!raw) return "Default"

  const providerMatch = raw.match(/^([A-Za-z0-9_.-]+)\s+-\s+(.+)$/)
  const providerPrefix = providerMatch ? providerMatch[1] : ""
  const body = providerMatch ? providerMatch[2].trim() : raw

  const escapedGroup = groupName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
  const stripped = body
    .replace(new RegExp(`^${escapedGroup}\\s*[-–—·•:|/]?\\s*`, "i"), "")
    .trim()

  if (providerPrefix) {
    return stripped ? `${providerPrefix} · ${stripped}` : providerPrefix
  }
  return stripped || raw
}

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
  const { t } = useTranslation()
  const [activeTab, setActiveTab] = useState<"tracks" | "style">("tracks")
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
      const groupName = getSubtitleGroupName(sub)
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
    <div className="absolute right-0 bottom-14 z-40 w-[350px] overflow-hidden rounded-[8px] border border-white/12 bg-[#141414]/95 shadow-[0_20px_50px_rgba(0,0,0,0.85)] backdrop-blur-xl sm:w-[540px]">
      {/* Header with Segmented Switch */}
      <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-3">
        <div className="flex items-center gap-2">
          <Icon name="subtitles" filled size={19} className="text-primary" />
          <span className="text-sm font-semibold tracking-[0.01em] text-white">
            {t("player.audioAndSubtitles")}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center rounded-[5px] bg-white/8 p-0.5">
            <Button
              type="button"
              variant="ghost"
              size="xs"
              onClick={() => setActiveTab("tracks")}
              className={cn(
                "h-6 rounded-[4px] px-2.5 text-[11px] font-medium transition-colors",
                activeTab === "tracks"
                  ? "bg-white/18 text-white hover:bg-white/20"
                  : "text-zinc-400 hover:bg-transparent hover:text-white"
              )}
            >
              {t("player.tracks")}
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="xs"
              onClick={() => setActiveTab("style")}
              className={cn(
                "h-6 rounded-[4px] px-2.5 text-[11px] font-medium transition-colors",
                activeTab === "style"
                  ? "bg-white/18 text-white hover:bg-white/20"
                  : "text-zinc-400 hover:bg-transparent hover:text-white"
              )}
            >
              {t("player.syncAndStyle")}
            </Button>
          </div>

          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            aria-label="Close audio and subtitles menu"
            onClick={onClose}
            className="h-7 w-7 rounded-full text-zinc-400 hover:bg-white/10 hover:text-white"
          >
            <Icon name="close" size={16} />
          </Button>
        </div>
      </div>

      {activeTab === "tracks" ? (
        <div
          className={cn(
            "grid divide-y divide-white/10 sm:divide-x sm:divide-y-0",
            audioTracks.length > 0 ? "sm:grid-cols-[190px_1fr]" : "grid-cols-1"
          )}
        >
          {/* Audio Column */}
          {audioTracks.length > 0 && (
            <div className="p-3.5">
              <p className="mb-2.5 px-1.5 text-[11px] font-semibold tracking-[0.1em] text-zinc-400 uppercase">
                {t("player.audio")}
              </p>
              <div className="max-h-64 space-y-0.5 overflow-y-auto pr-1">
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
                          ? "bg-white/12 font-semibold text-white hover:bg-white/15"
                          : "text-zinc-300 hover:bg-white/8 hover:text-white"
                      )}
                    >
                      <span className="truncate">{t.name}</span>
                      {isSelected && (
                        <Icon
                          name="check"
                          size={15}
                          className="shrink-0 text-primary"
                        />
                      )}
                    </Button>
                  )
                })}
              </div>
            </div>
          )}

          {/* Subtitles Column */}
          <div className="min-w-0 p-3.5">
            <div className="mb-2.5 flex items-center justify-between gap-2 px-1">
              <p className="text-[11px] font-semibold tracking-[0.1em] text-zinc-400 uppercase">
                {t("player.subtitles")}
                <span className="ml-1.5 text-zinc-500">
                  ({subtitles.length})
                </span>
              </p>
              <Button
                type="button"
                variant="secondary"
                size="xs"
                disabled={isFetchingExternalSubs}
                onClick={onFetchExternalSubtitles}
                className="h-6 gap-1.5 rounded-[4px] border border-white/10 bg-white/8 px-2.5 text-[11px] font-medium text-zinc-200 hover:bg-white/15 hover:text-white"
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
                {isFetchingExternalSubs
                  ? t("player.fetching")
                  : t("player.fetchExternal")}
              </Button>
            </div>

            {/* Search */}
            <div className="relative mb-2.5 flex items-center">
              <Icon
                name="search"
                size={15}
                className="pointer-events-none absolute left-2.5 text-zinc-400"
              />
              <Input
                value={subQuery}
                onChange={(e) => setSubQuery(e.target.value)}
                placeholder={t("player.searchSubPlaceholder")}
                className="h-8 rounded-[5px] border-white/10 bg-white/6 pr-7 pl-8 text-xs text-white placeholder:text-zinc-500 focus-visible:border-white/30 focus-visible:ring-0 dark:bg-white/6"
              />
              {subQuery && (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  aria-label="Clear subtitle search"
                  onClick={() => setSubQuery("")}
                  className="absolute right-1 h-6 w-6 rounded-full text-zinc-400 hover:bg-white/10 hover:text-white"
                >
                  <Icon name="close" size={13} />
                </Button>
              )}
            </div>

            {/* Subtitle List */}
            <div className="max-h-56 space-y-1 overflow-y-auto pr-1">
              <Button
                type="button"
                variant="ghost"
                onClick={() => onSelectSubtitle(null)}
                className={cn(
                  "h-8 w-full justify-between rounded-[4px] px-2.5 text-left text-xs",
                  !selectedSubUrl
                    ? "bg-white/12 font-semibold text-white hover:bg-white/15"
                    : "text-zinc-300 hover:bg-white/8 hover:text-white"
                )}
              >
                <span>{t("common.off")}</span>
                {!selectedSubUrl && (
                  <Icon name="check" size={15} className="text-primary" />
                )}
              </Button>

              <div className="my-1 border-t border-white/8" />

              {groupedSubtitles.length === 0 ? (
                <p className="py-5 text-center text-xs text-zinc-500">
                  {t("player.noMatchingSubtitles")}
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
                          "h-8 w-full justify-between rounded-[4px] px-2 text-xs font-medium",
                          hasActiveSub
                            ? "bg-white/10 text-white hover:bg-white/14"
                            : "text-zinc-200 hover:bg-white/6 hover:text-white"
                        )}
                      >
                        <span className="flex min-w-0 items-center gap-1.5">
                          <Icon
                            name={isOpen ? "expand_more" : "chevron_right"}
                            size={15}
                            className="shrink-0 text-zinc-400"
                          />
                          <span className="truncate">{groupName}</span>
                          {hasActiveSub && (
                            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                          )}
                        </span>
                        <span className="shrink-0 rounded bg-white/8 px-1.5 py-0.5 text-[10px] text-zinc-400 tabular-nums">
                          {items.length}
                        </span>
                      </Button>

                      {isOpen && (
                        <div className="space-y-0.5 border-l border-white/10 pl-2.5 ml-3">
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
                                    ? "bg-white/14 font-semibold text-white hover:bg-white/18"
                                    : "text-zinc-300 hover:bg-white/8 hover:text-white"
                                )}
                              >
                                <span className="truncate">
                                  {formatSubtitleItemTitle(s, groupName)}
                                </span>
                                {isSelected && (
                                  <Icon
                                    name="check"
                                    size={14}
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
      ) : (
        <div className="space-y-4 p-4">
          {/* Live Subtitle Preview */}
          <div className="flex min-h-16 items-center justify-center rounded-[6px] border border-white/8 bg-gradient-to-b from-zinc-900 to-black px-4 py-3 text-center">
            <span
              style={{
                fontSize: `${Math.round(subSize * 0.42)}px`,
                backgroundColor: subBg,
                fontWeight: subBold ? 900 : 700,
              }}
              className="rounded px-2 py-0.5 leading-snug text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]"
            >
              {t("player.sampleSubtitle")}
            </span>
          </div>

          {/* Timing Sync */}
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-white">
                {t("player.timingSync")}
              </p>
              <p className="text-[11px] text-zinc-400">
                {t("player.adjustDelay")}
              </p>
            </div>
            <div className="flex items-center gap-1 rounded-[5px] bg-white/8 p-0.5">
              <Button
                type="button"
                variant="ghost"
                size="xs"
                onClick={() =>
                  onChangeSubOffset(Number((subOffset - 0.5).toFixed(1)))
                }
                className="h-7 rounded-[4px] px-2.5 text-xs text-zinc-200 hover:bg-white/12 hover:text-white"
              >
                -0.5s
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="xs"
                onClick={() => onChangeSubOffset(0)}
                className="h-7 min-w-12 rounded-[4px] px-2 text-xs font-semibold text-white tabular-nums hover:bg-white/10"
              >
                {subOffset > 0 ? `+${subOffset}` : subOffset}s
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="xs"
                onClick={() =>
                  onChangeSubOffset(Number((subOffset + 0.5).toFixed(1)))
                }
                className="h-7 rounded-[4px] px-2.5 text-xs text-zinc-200 hover:bg-white/12 hover:text-white"
              >
                +0.5s
              </Button>
            </div>
          </div>

          {/* Text Size */}
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-white">
              {t("player.textSize")}
            </p>
            <div className="grid grid-cols-3 gap-2">
              {SIZE_OPTIONS.map((opt) => (
                <Button
                  key={opt.value}
                  type="button"
                  variant="ghost"
                  size="xs"
                  onClick={() => onChangeSubSize(opt.value)}
                  className={cn(
                    "h-8 rounded-[5px] border text-xs font-medium transition-colors",
                    subSize === opt.value
                      ? "border-primary bg-primary text-white hover:bg-primary/90"
                      : "border-white/10 bg-white/6 text-zinc-300 hover:bg-white/12 hover:text-white"
                  )}
                >
                  {t(opt.labelKey)}
                </Button>
              ))}
            </div>
          </div>

          {/* Background */}
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-white">
              {t("player.background")}
            </p>
            <div className="grid grid-cols-3 gap-2">
              {BG_OPTIONS.map((opt) => (
                <Button
                  key={opt.labelKey}
                  type="button"
                  variant="ghost"
                  size="xs"
                  onClick={() => onChangeSubBg(opt.value)}
                  className={cn(
                    "h-8 rounded-[5px] border text-xs font-medium transition-colors",
                    subBg === opt.value
                      ? "border-primary bg-primary text-white hover:bg-primary/90"
                      : "border-white/10 bg-white/6 text-zinc-300 hover:bg-white/12 hover:text-white"
                  )}
                >
                  {t(opt.labelKey)}
                </Button>
              ))}
            </div>
          </div>

          {/* Bold & Reset Footer */}
          <div className="flex items-center justify-between border-t border-white/10 pt-3">
            <div className="flex items-center gap-3">
              <Switch
                aria-label="Toggle bold subtitle text"
                checked={subBold}
                onCheckedChange={onChangeSubBold}
              />
              <div>
                <p className="text-xs font-medium text-white">
                  {t("player.boldText")}
                </p>
                <p className="text-[11px] text-zinc-400">
                  {t("player.heavierWeight")}
                </p>
              </div>
            </div>

            <Button
              type="button"
              variant="ghost"
              size="xs"
              onClick={onResetSubtitleStyle}
              className="h-7 gap-1 rounded-[4px] px-2 text-xs text-zinc-400 hover:bg-white/10 hover:text-white"
            >
              <Icon name="restart_alt" size={15} />
              {t("common.reset")}
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
