import { differenceInCalendarDays } from 'date-fns'
import type { Booking, TimelineSegment } from '../types'
import { fromIsoDate, toIsoDate } from './dates'

function bookingOverlapsWindow(booking: Booking, windowStart: Date, windowEndExclusive: Date): boolean {
  const checkIn = fromIsoDate(booking.checkInDate)
  const checkOut = fromIsoDate(booking.checkOutDate)
  return checkIn < windowEndExclusive && checkOut > windowStart
}

export function buildRoomTimeline(
  roomId: string,
  bookings: Booking[],
  visibleDates: Date[],
): TimelineSegment[] {
  if (visibleDates.length === 0) return []

  const windowStart = visibleDates[0]
  const windowEndExclusive = new Date(visibleDates[visibleDates.length - 1])
  windowEndExclusive.setDate(windowEndExclusive.getDate() + 1)

  const roomBookings = bookings
    .filter(
      (booking) =>
        booking.roomId === roomId && bookingOverlapsWindow(booking, windowStart, windowEndExclusive),
    )
    .sort((left, right) => left.checkInDate.localeCompare(right.checkInDate))

  const segments: TimelineSegment[] = []
  let cursor = 0

  for (const booking of roomBookings) {
    const rawStart = differenceInCalendarDays(fromIsoDate(booking.checkInDate), windowStart)
    const rawEnd = differenceInCalendarDays(fromIsoDate(booking.checkOutDate), windowStart)
    const startIndex = Math.max(cursor, Math.max(0, rawStart))
    const endIndex = Math.min(visibleDates.length, rawEnd)

    if (endIndex <= startIndex) continue

    if (startIndex > cursor) {
      segments.push({
        kind: 'empty',
        key: `empty:${roomId}:${toIsoDate(visibleDates[cursor])}`,
        startIndex: cursor,
        span: startIndex - cursor,
      })
    }

    segments.push({
      kind: 'booking',
      key: booking.id,
      startIndex,
      span: endIndex - startIndex,
      booking,
      clippedAtStart: rawStart < 0,
      clippedAtEnd: rawEnd > visibleDates.length,
    })
    cursor = endIndex
  }

  if (cursor < visibleDates.length) {
    segments.push({
      kind: 'empty',
      key: `empty:${roomId}:${toIsoDate(visibleDates[cursor])}`,
      startIndex: cursor,
      span: visibleDates.length - cursor,
    })
  }

  return segments
}

export function bookingNightCount(booking: Booking): number {
  return Math.max(
    0,
    differenceInCalendarDays(fromIsoDate(booking.checkOutDate), fromIsoDate(booking.checkInDate)),
  )
}
