import { describe, expect, it } from 'vitest'
import {
  buildDateRange,
  calendarDayOffset,
  formatDateRange,
  formatDayMonth,
  formatLongDate,
  formatWeekday,
  shiftDateWindow,
  toIsoDate,
} from './dates'

describe('Tape Chart date helpers', () => {
  it('builds an inclusive visible range without mutating the input date', () => {
    const startDate = new Date(2026, 7, 9, 18, 30)
    const dates = buildDateRange(startDate, 3)

    expect(dates.map(toIsoDate)).toEqual(['2026-08-09', '2026-08-10', '2026-08-11'])
    expect(startDate.getHours()).toBe(18)
  })

  it('moves backward and forward by the selected view size', () => {
    const startDate = new Date(2026, 7, 9)

    expect(toIsoDate(shiftDateWindow(startDate, -1, 7))).toBe('2026-08-02')
    expect(toIsoDate(shiftDateWindow(startDate, 1, 14))).toBe('2026-08-23')
  })

  it('calculates local calendar offsets across month boundaries', () => {
    const startDate = new Date(2026, 7, 30)
    const date = new Date(2026, 8, 2)

    expect(calendarDayOffset(date, startDate)).toBe(3)
  })

  it('rejects invalid view sizes', () => {
    expect(() => buildDateRange(new Date(2026, 7, 9), 0)).toThrow(RangeError)
    expect(() => buildDateRange(new Date(2026, 7, 9), 2.5)).toThrow(RangeError)
  })

  it('formats Uzbek dates without unsupported Intl locale tokens', () => {
    const startDate = new Date(2026, 7, 9)
    const endDate = new Date(2026, 7, 15)

    expect(formatWeekday(startDate, 'uz')).toBe('Yak')
    expect(formatDayMonth(startDate, 'uz')).toBe('09 avg')
    expect(formatLongDate(startDate, 'uz')).toBe('9 avgust 2026')
    expect(formatDateRange(startDate, endDate, 'uz')).toBe('9 avg — 15 avg 2026')
  })
})
