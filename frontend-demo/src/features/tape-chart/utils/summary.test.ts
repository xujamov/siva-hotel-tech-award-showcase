import { describe, expect, it } from 'vitest'
import type { Booking, Room } from '../types'
import { computeOperationalSummary } from './summary'

const rooms: Room[] = [
  { id: 'room-1', number: '101', floor: 1, roomType: 'standard', housekeepingStatus: 'ready' },
  { id: 'room-2', number: '102', floor: 1, roomType: 'standard', housekeepingStatus: 'cleaning' },
  { id: 'room-3', number: '103', floor: 1, roomType: 'standard', housekeepingStatus: 'outOfOrder' },
]

const booking: Booking = {
  id: 'booking-1',
  confirmationNumber: 'SVA-1',
  roomId: 'room-1',
  guestName: 'Synthetic Guest',
  checkInDate: '2026-08-09',
  checkOutDate: '2026-08-11',
  status: 'arriving',
  source: 'direct',
  adults: 1,
  children: 0,
  balanceDue: 0,
  currency: 'UZS',
}

describe('operational summary', () => {
  it('excludes out-of-order rooms from sellable inventory', () => {
    expect(computeOperationalSummary(rooms, [booking], '2026-08-09')).toEqual({
      totalRooms: 3,
      sellableRooms: 2,
      occupiedRooms: 1,
      availableRooms: 1,
      arrivals: 1,
      departures: 0,
      needsAttention: 2,
      occupancyPercent: 50,
    })
  })
})
