import { addDays } from 'date-fns'
import type { Booking, Room, TapeChartSnapshot } from '@/features/tape-chart/types'
import { getToday, toIsoDate } from '@/features/tape-chart/utils/dates'

const ROOMS: Room[] = [
  { id: 'room-101', number: '101', floor: 1, roomType: 'standard', housekeepingStatus: 'ready' },
  { id: 'room-102', number: '102', floor: 1, roomType: 'standard', housekeepingStatus: 'ready' },
  { id: 'room-103', number: '103', floor: 1, roomType: 'standard', housekeepingStatus: 'cleaning' },
  { id: 'room-201', number: '201', floor: 2, roomType: 'deluxe', housekeepingStatus: 'ready' },
  { id: 'room-202', number: '202', floor: 2, roomType: 'deluxe', housekeepingStatus: 'outOfOrder' },
  { id: 'room-203', number: '203', floor: 2, roomType: 'deluxe', housekeepingStatus: 'ready' },
  { id: 'room-301', number: '301', floor: 3, roomType: 'family', housekeepingStatus: 'ready' },
  { id: 'room-302', number: '302', floor: 3, roomType: 'family', housekeepingStatus: 'inspection' },
  { id: 'room-401', number: '401', floor: 4, roomType: 'suite', housekeepingStatus: 'ready' },
]

interface BookingBlueprint extends Omit<Booking, 'checkInDate' | 'checkOutDate'> {
  checkInOffset: number
  checkOutOffset: number
}

const BOOKING_BLUEPRINTS: BookingBlueprint[] = [
  {
    id: 'booking-01',
    confirmationNumber: 'SVA-26041',
    roomId: 'room-101',
    guestName: 'Dilnoza Karimova',
    checkInOffset: -2,
    checkOutOffset: 2,
    status: 'checkedIn',
    source: 'direct',
    adults: 2,
    children: 0,
    balanceDue: 0,
    currency: 'UZS',
  },
  {
    id: 'booking-02',
    confirmationNumber: 'SVA-26048',
    roomId: 'room-102',
    guestName: 'Azizbek Rahimov',
    checkInOffset: 0,
    checkOutOffset: 2,
    status: 'arriving',
    source: 'website',
    adults: 1,
    children: 0,
    balanceDue: 480000,
    currency: 'UZS',
  },
  {
    id: 'booking-03',
    confirmationNumber: 'SVA-26053',
    roomId: 'room-103',
    guestName: 'Nodira Usmonova',
    checkInOffset: 0,
    checkOutOffset: 1,
    status: 'arriving',
    source: 'travelAgency',
    adults: 2,
    children: 1,
    balanceDue: 0,
    currency: 'UZS',
  },
  {
    id: 'booking-04',
    confirmationNumber: 'SVA-26057',
    roomId: 'room-201',
    guestName: 'Kamol Yusupov',
    checkInOffset: 1,
    checkOutOffset: 4,
    status: 'confirmed',
    source: 'corporate',
    adults: 1,
    children: 0,
    balanceDue: 1250000,
    currency: 'UZS',
  },
  {
    id: 'booking-05',
    confirmationNumber: 'SVA-26018',
    roomId: 'room-201',
    guestName: 'Madina Sobirova',
    checkInOffset: -6,
    checkOutOffset: -3,
    status: 'checkedOut',
    source: 'website',
    adults: 2,
    children: 0,
    balanceDue: 0,
    currency: 'UZS',
  },
  {
    id: 'booking-06',
    confirmationNumber: 'SVA-26062',
    roomId: 'room-203',
    guestName: 'Sardor Mamatov',
    checkInOffset: 5,
    checkOutOffset: 9,
    status: 'confirmed',
    source: 'direct',
    adults: 2,
    children: 0,
    balanceDue: 960000,
    currency: 'UZS',
  },
  {
    id: 'booking-07',
    confirmationNumber: 'SVA-26022',
    roomId: 'room-301',
    guestName: 'Umida Xolmatova',
    checkInOffset: -4,
    checkOutOffset: 0,
    status: 'checkedIn',
    source: 'travelAgency',
    adults: 2,
    children: 2,
    balanceDue: 0,
    currency: 'UZS',
  },
  {
    id: 'booking-08',
    confirmationNumber: 'SVA-26068',
    roomId: 'room-302',
    guestName: 'Alisher va Malika',
    checkInOffset: 3,
    checkOutOffset: 6,
    status: 'confirmed',
    source: 'website',
    adults: 2,
    children: 2,
    balanceDue: 1860000,
    currency: 'UZS',
  },
  {
    id: 'booking-09',
    confirmationNumber: 'SVA-26044',
    roomId: 'room-401',
    guestName: 'Jasur Abdullayev',
    checkInOffset: -1,
    checkOutOffset: 4,
    status: 'checkedIn',
    source: 'corporate',
    adults: 2,
    children: 0,
    balanceDue: 2400000,
    currency: 'UZS',
  },
  {
    id: 'booking-10',
    confirmationNumber: 'SVA-26071',
    roomId: 'room-101',
    guestName: 'Mohira Shukurova',
    checkInOffset: 3,
    checkOutOffset: 5,
    status: 'confirmed',
    source: 'direct',
    adults: 1,
    children: 0,
    balanceDue: 620000,
    currency: 'UZS',
  }
]

function waitForMockResponse(signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    const timeoutId = window.setTimeout(resolve, 280)

    signal?.addEventListener(
      'abort',
      () => {
        window.clearTimeout(timeoutId)
        reject(new DOMException('Request aborted', 'AbortError'))
      },
      { once: true },
    )
  })
}

export async function fetchTapeChartSnapshot(signal?: AbortSignal): Promise<TapeChartSnapshot> {
  await waitForMockResponse(signal)

  const today = getToday()
  const bookings: Booking[] = BOOKING_BLUEPRINTS.map(
    ({ checkInOffset, checkOutOffset, ...booking }) => ({
      ...booking,
      checkInDate: toIsoDate(addDays(today, checkInOffset)),
      checkOutDate: toIsoDate(addDays(today, checkOutOffset)),
    }),
  )

  return {
    rooms: ROOMS.map((room) => ({ ...room })),
    bookings,
    generatedAt: new Date().toISOString(),
  }
}
