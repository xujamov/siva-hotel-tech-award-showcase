import { describe, expect, it } from 'vitest'
import type { Booking } from '../types'
import { buildDateRange } from './dates'
import { bookingNightCount, buildRoomTimeline } from './layout'

function createBooking(overrides: Partial<Booking> = {}): Booking {
  return {
    id: 'booking-test',
    confirmationNumber: 'SVA-TEST',
    roomId: 'room-101',
    guestName: 'Synthetic Guest',
    checkInDate: '2026-08-10',
    checkOutDate: '2026-08-13',
    status: 'confirmed',
    source: 'direct',
    adults: 2,
    children: 0,
    balanceDue: 0,
    currency: 'UZS',
    ...overrides,
  }
}

describe('Tape Chart booking layout', () => {
  const dates = buildDateRange(new Date(2026, 7, 9), 7)

  it('places a three-night booking between empty segments', () => {
    const segments = buildRoomTimeline('room-101', [createBooking()], dates)

    expect(segments.map((segment) => [segment.kind, segment.startIndex, segment.span])).toEqual([
      ['empty', 0, 1],
      ['booking', 1, 3],
      ['empty', 4, 3],
    ])
  })

  it('clips a booking that starts before the visible range', () => {
    const segments = buildRoomTimeline(
      'room-101',
      [createBooking({ checkInDate: '2026-08-07', checkOutDate: '2026-08-11' })],
      dates,
    )
    const bookingSegment = segments.find((segment) => segment.kind === 'booking')

    expect(bookingSegment).toMatchObject({
      kind: 'booking',
      startIndex: 0,
      span: 2,
      clippedAtStart: true,
      clippedAtEnd: false,
    })
  })

  it('treats check-out as exclusive and ignores a stay ending at window start', () => {
    const segments = buildRoomTimeline(
      'room-101',
      [createBooking({ checkInDate: '2026-08-06', checkOutDate: '2026-08-09' })],
      dates,
    )

    expect(segments).toHaveLength(1)
    expect(segments[0]).toMatchObject({ kind: 'empty', startIndex: 0, span: 7 })
  })

  it('counts hotel nights from local dates', () => {
    expect(bookingNightCount(createBooking())).toBe(3)
  })
})
