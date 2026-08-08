import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import en from './locales/en.json'
import ru from './locales/ru.json'
import uz from './locales/uz.json'

export const supportedLanguages = ['uz', 'en', 'ru'] as const

export type SupportedLanguage = (typeof supportedLanguages)[number]

export function resolveSupportedLanguage(value: string | undefined): SupportedLanguage {
  return supportedLanguages.find((language) => language === value) ?? 'uz'
}

export const translationResources = {
  uz: { translation: uz },
  en: { translation: en },
  ru: { translation: ru },
}

void i18n.use(initReactI18next).init({
  resources: translationResources,
  lng: 'uz',
  fallbackLng: 'uz',
  interpolation: {
    escapeValue: false,
  },
})

export { i18n }
