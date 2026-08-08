import { addDays, differenceInCalendarDays, isSameDay, parseISO, startOfDay } from 'date-fns'
import type { SupportedLanguage } from '@/i18n/i18n'

const LOCALES: Record<SupportedLanguage, string> = {
  uz: 'uz-UZ',
  en: 'en-GB',
  ru: 'ru-RU',
}

const UZ_WEEKDAYS = ['Yak', 'Dush', 'Sesh', 'Chor', 'Pay', 'Jum', 'Shan'] as const
const UZ_MONTHS_SHORT = [
  'yan',
  'fev',
  'mar',
  'apr',
  'may',
  'iyun',
  'iyul',
  'avg',
  'sen',
  'okt',
  'noy',
  'dek',
] as const
const UZ_MONTHS_LONG = [
  'yanvar',
  'fevral',
  'mart',
  'aprel',
  'may',
  'iyun',
  'iyul',
  'avgust',
  'sentabr',
  'oktabr',
  'noyabr',
  'dekabr',
] as const

export function toIsoDate(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function fromIsoDate(value: string): Date {
  return startOfDay(parseISO(value))
}

export function getToday(): Date {
  return startOfDay(new Date())
}

export function buildDateRange(startDate: Date, dayCount: number): Date[] {
  if (!Number.isInteger(dayCount) || dayCount < 1) {
    throw new RangeError('dayCount must be a positive integer')
  }

  const start = startOfDay(startDate)
  return Array.from({ length: dayCount }, (_, index) => addDays(start, index))
}

export function shiftDateWindow(startDate: Date, direction: -1 | 1, dayCount: number): Date {
  return addDays(startOfDay(startDate), direction * dayCount)
}

export function calendarDayOffset(date: Date, startDate: Date): number {
  return differenceInCalendarDays(startOfDay(date), startOfDay(startDate))
}

export function isCalendarToday(date: Date): boolean {
  return isSameDay(date, new Date())
}

export function formatWeekday(date: Date, language: SupportedLanguage): string {
  if (language === 'uz') return UZ_WEEKDAYS[date.getDay()]

  return new Intl.DateTimeFormat(LOCALES[language], { weekday: 'short' })
    .format(date)
    .replace('.', '')
}

export function formatDayMonth(date: Date, language: SupportedLanguage): string {
  if (language === 'uz') {
    return `${String(date.getDate()).padStart(2, '0')} ${UZ_MONTHS_SHORT[date.getMonth()]}`
  }

  return new Intl.DateTimeFormat(LOCALES[language], { day: '2-digit', month: 'short' })
    .format(date)
    .replace('.', '')
}

export function formatLongDate(date: Date, language: SupportedLanguage): string {
  if (language === 'uz') {
    return `${date.getDate()} ${UZ_MONTHS_LONG[date.getMonth()]} ${date.getFullYear()}`
  }

  return new Intl.DateTimeFormat(LOCALES[language], {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date)
}

export function formatDateRange(
  startDate: Date,
  endDate: Date,
  language: SupportedLanguage,
): string {
  if (language === 'uz') {
    const start = `${startDate.getDate()} ${UZ_MONTHS_SHORT[startDate.getMonth()]}`
    const end = `${endDate.getDate()} ${UZ_MONTHS_SHORT[endDate.getMonth()]} ${endDate.getFullYear()}`
    return `${start} — ${end}`
  }

  const start = new Intl.DateTimeFormat(LOCALES[language], {
    day: 'numeric',
    month: 'short',
  }).format(startDate)
  const end = new Intl.DateTimeFormat(LOCALES[language], {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(endDate)
  return `${start} — ${end}`
}

export function formatClockTime(date: Date, language: SupportedLanguage): string {
  return new Intl.DateTimeFormat(LOCALES[language], {
    hour: '2-digit',
    minute: '2-digit',
  }).format(date)
}

export function formatMoney(
  amount: number,
  currency: 'UZS',
  language: SupportedLanguage,
): string {
  return new Intl.NumberFormat(LOCALES[language], {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(amount)
}
