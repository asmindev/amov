import { create } from "zustand"
import { APP_CONFIG } from "@/core/config/app.config"
import { PLAYER_CONFIG } from "@/core/config/player.config"
import { STORAGE_KEYS } from "@/core/constants/storage-keys"
import { typedStorage } from "@/core/storage/typed-storage"
import i18n, { toI18nLang } from "@/i18n"
import { queryClient } from "@/lib/query-client"

interface PreferencesState {
  language: string
  preferredProvider: string
  subSize: number
  subBg: string
  subFont: string
  subLineHeight: number
  subOffset: number
  subMargin: number
  subBold: boolean

  setLanguage: (lang: string) => void
  setPreferredProvider: (provider: string) => void
  setSubSize: (size: number) => void
  setSubBg: (bg: string) => void
  setSubFont: (font: string) => void
  setSubLineHeight: (lh: number) => void
  setSubOffset: (offset: number) => void
  setSubMargin: (margin: number) => void
  setSubBold: (bold: boolean) => void
  resetSubtitleStyle: () => void
}

export const usePreferencesStore = create<PreferencesState>((set) => ({
  language: toI18nLang(
    typedStorage.getString(STORAGE_KEYS.appLanguage, APP_CONFIG.defaultLanguage)
  ),
  preferredProvider: typedStorage.getString(
    STORAGE_KEYS.preferredProvider,
    PLAYER_CONFIG.defaultProviders[0]
  ),
  subSize: typedStorage.getNumber(
    STORAGE_KEYS.subSize,
    PLAYER_CONFIG.subtitleDefaults.size
  ),
  subBg: typedStorage.getString(
    STORAGE_KEYS.subBg,
    PLAYER_CONFIG.subtitleDefaults.bg
  ),
  subFont: typedStorage.getString(
    STORAGE_KEYS.subFont,
    PLAYER_CONFIG.subtitleDefaults.font
  ),
  subLineHeight: typedStorage.getNumber(
    STORAGE_KEYS.subLineHeight,
    PLAYER_CONFIG.subtitleDefaults.lineHeight
  ),
  subOffset: typedStorage.getNumber(
    STORAGE_KEYS.subOffset,
    PLAYER_CONFIG.subtitleDefaults.offset
  ),
  subMargin: typedStorage.getNumber(
    STORAGE_KEYS.subMargin,
    PLAYER_CONFIG.subtitleDefaults.margin
  ),
  subBold:
    typedStorage.getString(
      STORAGE_KEYS.subBold,
      String(PLAYER_CONFIG.subtitleDefaults.bold)
    ) !== "false",

  setLanguage: (language) => {
    const normalized = toI18nLang(language)
    typedStorage.setString(STORAGE_KEYS.appLanguage, normalized)
    void i18n.changeLanguage(normalized)
    set({ language: normalized })
    void queryClient.invalidateQueries({ queryKey: ["tmdb"] })
  },
  setPreferredProvider: (preferredProvider) => {
    typedStorage.setString(STORAGE_KEYS.preferredProvider, preferredProvider)
    set({ preferredProvider })
  },
  setSubSize: (subSize) => {
    typedStorage.setString(STORAGE_KEYS.subSize, String(subSize))
    set({ subSize })
  },
  setSubBg: (subBg) => {
    typedStorage.setString(STORAGE_KEYS.subBg, subBg)
    set({ subBg })
  },
  setSubFont: (subFont) => {
    typedStorage.setString(STORAGE_KEYS.subFont, subFont)
    set({ subFont })
  },
  setSubLineHeight: (subLineHeight) => {
    typedStorage.setString(STORAGE_KEYS.subLineHeight, String(subLineHeight))
    set({ subLineHeight })
  },
  setSubOffset: (subOffset) => {
    typedStorage.setString(STORAGE_KEYS.subOffset, String(subOffset))
    set({ subOffset })
  },
  setSubMargin: (subMargin) => {
    typedStorage.setString(STORAGE_KEYS.subMargin, String(subMargin))
    set({ subMargin })
  },
  setSubBold: (subBold) => {
    typedStorage.setString(STORAGE_KEYS.subBold, String(subBold))
    set({ subBold })
  },
  resetSubtitleStyle: () => {
    const d = PLAYER_CONFIG.subtitleDefaults
    typedStorage.setString(STORAGE_KEYS.subSize, String(d.size))
    typedStorage.setString(STORAGE_KEYS.subBg, d.bg)
    typedStorage.setString(STORAGE_KEYS.subFont, d.font)
    typedStorage.setString(STORAGE_KEYS.subLineHeight, String(d.lineHeight))
    typedStorage.setString(STORAGE_KEYS.subOffset, String(d.offset))
    typedStorage.setString(STORAGE_KEYS.subMargin, String(d.margin))
    typedStorage.setString(STORAGE_KEYS.subBold, String(d.bold))
    set({
      subSize: d.size,
      subBg: d.bg,
      subFont: d.font,
      subLineHeight: d.lineHeight,
      subOffset: d.offset,
      subMargin: d.margin,
      subBold: d.bold,
    })
  },
}))
