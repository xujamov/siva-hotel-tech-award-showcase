import { Languages } from 'lucide-react'
import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import {
  resolveSupportedLanguage,
  supportedLanguages,
  type SupportedLanguage,
} from '@/i18n/i18n'
import { cn } from '@/utils/cn'

const LANGUAGE_CODES: Record<SupportedLanguage, string> = {
  uz: 'UZ',
  en: 'EN',
  ru: 'RU',
}

export function LanguageSwitcher() {
  const { t, i18n } = useTranslation()
  const activeLanguage = resolveSupportedLanguage(i18n.resolvedLanguage)

  useEffect(() => {
    document.documentElement.lang = activeLanguage
  }, [activeLanguage])

  const changeLanguage = (language: SupportedLanguage): void => {
    void i18n.changeLanguage(language)
  }

  return (
    <div
      className="flex items-center gap-1 rounded-xl border border-white/10 bg-white/10 p-1 shadow-inner backdrop-blur"
      aria-label={t('language.label')}
      role="group"
    >
      <Languages className="mx-1 hidden h-4 w-4 text-siva-200 sm:block" aria-hidden="true" />
      {supportedLanguages.map((language) => (
        <button
          key={language}
          type="button"
          onClick={() => changeLanguage(language)}
          className={cn(
            'rounded-lg px-2.5 py-1.5 text-[11px] font-bold tracking-wide transition focus:outline-none focus-visible:ring-2 focus-visible:ring-siva-300',
            activeLanguage === language
              ? 'bg-white text-siva-950 shadow-sm'
              : 'text-siva-100 hover:bg-white/10 hover:text-white',
          )}
          aria-pressed={activeLanguage === language}
          aria-label={t(`language.${language}`)}
          title={t(`language.${language}`)}
        >
          {LANGUAGE_CODES[language]}
        </button>
      ))}
    </div>
  )
}
