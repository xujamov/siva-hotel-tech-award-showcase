import { describe, expect, it } from 'vitest'
import en from './locales/en.json'
import ru from './locales/ru.json'
import uz from './locales/uz.json'

function flattenTranslationKeys(value: unknown, prefix = ''): string[] {
  if (typeof value === 'string') return [prefix]
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new TypeError(`Invalid translation value at ${prefix || 'root'}`)
  }

  return Object.entries(value).flatMap(([key, child]) => {
    const path = prefix ? `${prefix}.${key}` : key
    return flattenTranslationKeys(child, path)
  })
}

describe('translation key parity', () => {
  const uzKeys = flattenTranslationKeys(uz).sort()

  it('keeps English keys aligned with the Uzbek source locale', () => {
    expect(flattenTranslationKeys(en).sort()).toEqual(uzKeys)
  })

  it('keeps Russian keys aligned with the Uzbek source locale', () => {
    expect(flattenTranslationKeys(ru).sort()).toEqual(uzKeys)
  })

  it('provides a non-empty value for every locale entry', () => {
    for (const locale of [uz, en, ru]) {
      const values = flattenTranslationValues(locale)
      expect(values.every((value) => value.trim().length > 0)).toBe(true)
    }
  })
})

function flattenTranslationValues(value: unknown): string[] {
  if (typeof value === 'string') return [value]
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return []
  return Object.values(value).flatMap(flattenTranslationValues)
}
