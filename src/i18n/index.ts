import i18n from "i18next"
import { initReactI18next } from "react-i18next"
import { APP_CONFIG } from "@/core/config/app.config"
import { STORAGE_KEYS } from "@/core/constants/storage-keys"
import { typedStorage } from "@/core/storage/typed-storage"
import en from "./locales/en.json"
import id from "./locales/id.json"

export type AppLanguage = "en" | "id"

export function toI18nLang(lang?: string | null): AppLanguage {
  return (lang ?? "").toLowerCase().startsWith("id") ? "id" : "en"
}

export function toTmdbLang(lang?: string | null): "en-US" | "id-ID" {
  return toI18nLang(lang) === "id" ? "id-ID" : "en-US"
}

const storedLang = toI18nLang(
  typedStorage.getString(STORAGE_KEYS.appLanguage, APP_CONFIG.defaultLanguage)
)

void i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    id: { translation: id },
  },
  lng: storedLang,
  fallbackLng: "en",
  interpolation: {
    escapeValue: false,
  },
})

export default i18n
