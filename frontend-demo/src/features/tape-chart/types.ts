export type BookingStatus = 'confirmed' | 'arriving' | 'checkedIn' | 'checkedOut'

export type BookingSource = 'direct' | 'website' | 'travelAgency' | 'corporate'

export type HousekeepingStatus = 'ready' | 'cleaning' | 'inspection' | 'outOfOrder'

export type RoomType = 'standard' | 'deluxe' | 'family' | 'suite'

export interface Room {
  id: string
  number: string
  floor: number
  roomType: RoomType
  housekeepingStatus: HousekeepingStatus
}

export interface Booking {
  id: string
  confirmationNumber: string
  roomId: string
  guestName: string
  checkInDate: string
  checkOutDate: string
  status: BookingStatus
  source: BookingSource
  adults: number
  children: number
  balanceDue: number
  currency: 'UZS'
}

export interface TapeChartSnapshot {
  rooms: Room[]
  bookings: Booking[]
  generatedAt: string
}

export interface OperationalSummary {
  totalRooms: number
  sellableRooms: number
  occupiedRooms: number
  availableRooms: number
  arrivals: number
  departures: number
  needsAttention: number
  occupancyPercent: number
}

export interface EmptyTimelineSegment {
  kind: 'empty'
  key: string
  startIndex: number
  span: number
}

export interface BookingTimelineSegment {
  kind: 'booking'
  key: string
  startIndex: number
  span: number
  booking: Booking
  clippedAtStart: boolean
  clippedAtEnd: boolean
}

export type TimelineSegment = EmptyTimelineSegment | BookingTimelineSegment
