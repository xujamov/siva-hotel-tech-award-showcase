import type { Booking, OperationalSummary, Room } from '../types'

const LIVE_BOOKING_STATUSES = new Set<Booking['status']>(['confirmed', 'arriving', 'checkedIn'])

export function computeOperationalSummary(
  rooms: Room[],
  bookings: Booking[],
  todayIso: string,
): OperationalSummary {
  const unavailableRoomIds = new Set(
    rooms.filter((room) => room.housekeepingStatus === 'outOfOrder').map((room) => room.id),
  )
  const occupiedRoomIds = new Set(
    bookings
      .filter(
        (booking) =>
          LIVE_BOOKING_STATUSES.has(booking.status) &&
          booking.checkInDate <= todayIso &&
          booking.checkOutDate > todayIso &&
          !unavailableRoomIds.has(booking.roomId),
      )
      .map((booking) => booking.roomId),
  )
  const sellableRooms = Math.max(0, rooms.length - unavailableRoomIds.size)
  const occupiedRooms = occupiedRoomIds.size

  return {
    totalRooms: rooms.length,
    sellableRooms,
    occupiedRooms,
    availableRooms: Math.max(0, sellableRooms - occupiedRooms),
    arrivals: bookings.filter(
      (booking) => booking.checkInDate === todayIso && booking.status === 'arriving',
    ).length,
    departures: bookings.filter(
      (booking) => booking.checkOutDate === todayIso && booking.status === 'checkedIn',
    ).length,
    needsAttention: rooms.filter((room) => room.housekeepingStatus !== 'ready').length,
    occupancyPercent:
      sellableRooms === 0 ? 0 : Math.round((occupiedRooms / sellableRooms) * 100),
  }
}
