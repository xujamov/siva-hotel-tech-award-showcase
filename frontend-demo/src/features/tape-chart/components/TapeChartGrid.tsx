import { ChevronLeft, ChevronRight, Sparkles } from 'lucide-react'
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { resolveSupportedLanguage } from '@/i18n/i18n'
import { cn } from '@/utils/cn'
import type {
  Booking,
  BookingStatus,
  HousekeepingStatus,
  Room,
  RoomType,
} from '../types'
import {
  formatDayMonth,
  formatLongDate,
  formatWeekday,
  isCalendarToday,
} from '../utils/dates'
import { buildRoomTimeline } from '../utils/layout'

interface TapeChartGridProps {
  rooms: Room[]
  bookings: Booking[]
  dates: Date[]
  onBookingSelect: (booking: Booking) => void
}

interface BookingBarProps {
  booking: Booking
  room: Room
  clippedAtStart: boolean
  clippedAtEnd: boolean
  onSelect: (booking: Booking) => void
}

const ROOM_TYPE_ORDER: RoomType[] = ['standard', 'deluxe', 'family', 'suite']

const BOOKING_STYLES: Record<BookingStatus, string> = {
  arriving: 'border-amber-300 bg-amber-100 text-amber-950 hover:bg-amber-200 focus-visible:ring-amber-500',
  checkedIn:
    'border-emerald-300 bg-emerald-100 text-emerald-950 hover:bg-emerald-200 focus-visible:ring-emerald-500',
  confirmed:
    'border-indigo-300 bg-indigo-100 text-indigo-950 hover:bg-indigo-200 focus-visible:ring-indigo-500',
  checkedOut:
    'border-slate-300 bg-slate-100 text-slate-700 hover:bg-slate-200 focus-visible:ring-slate-500',
}

const BOOKING_DOTS: Record<BookingStatus, string> = {
  arriving: 'bg-amber-500',
  checkedIn: 'bg-emerald-500',
  confirmed: 'bg-indigo-500',
  checkedOut: 'bg-slate-400',
}

const HOUSEKEEPING_STYLES: Record<HousekeepingStatus, string> = {
  ready: 'bg-emerald-50 text-emerald-700 ring-emerald-100',
  cleaning: 'bg-amber-50 text-amber-700 ring-amber-100',
  inspection: 'bg-sky-50 text-sky-700 ring-sky-100',
  outOfOrder: 'bg-rose-50 text-rose-700 ring-rose-100',
}

function BookingBar({
  booking,
  room,
  clippedAtStart,
  clippedAtEnd,
  onSelect,
}: BookingBarProps) {
  const { t, i18n } = useTranslation()
  const language = resolveSupportedLanguage(i18n.resolvedLanguage)
  const startLabel = formatLongDate(new Date(`${booking.checkInDate}T00:00:00`), language)
  const endLabel = formatLongDate(new Date(`${booking.checkOutDate}T00:00:00`), language)

  return (
    <button
      type="button"
      onClick={() => onSelect(booking)}
      className={cn(
        'group flex h-11 w-full items-center gap-1.5 overflow-hidden rounded-lg border px-2 text-left shadow-sm transition focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-1',
        BOOKING_STYLES[booking.status],
      )}
      aria-label={t('chart.bookingAria', {
        guest: booking.guestName,
        room: room.number,
        start: startLabel,
        end: endLabel,
        status: t(`status.${booking.status}`),
      })}
    >
      {clippedAtStart ? <ChevronLeft className="h-3 w-3 shrink-0" aria-hidden="true" /> : null}
      <span className={`h-2 w-2 shrink-0 rounded-full ${BOOKING_DOTS[booking.status]}`} />
      <span className="min-w-0 flex-1 truncate text-xs font-bold">{booking.guestName}</span>
      <span className="hidden shrink-0 text-[10px] font-semibold opacity-60 sm:inline">
        {booking.confirmationNumber}
      </span>
      {clippedAtEnd ? <ChevronRight className="h-3 w-3 shrink-0" aria-hidden="true" /> : null}
    </button>
  )
}

export function TapeChartGrid({ rooms, bookings, dates, onBookingSelect }: TapeChartGridProps) {
  const { t, i18n } = useTranslation()
  const language = resolveSupportedLanguage(i18n.resolvedLanguage)
  const roomsByType = useMemo(
    () =>
      ROOM_TYPE_ORDER.map((roomType) => ({
        roomType,
        rooms: rooms.filter((room) => room.roomType === roomType),
      })).filter((group) => group.rooms.length > 0),
    [rooms],
  )
  const tableWidthClassName = dates.length > 7 ? 'min-w-[1540px]' : 'min-w-[930px]'

  return (
    <div className="tape-scroll max-h-[610px] overflow-auto bg-white">
      <table className={cn('w-full table-fixed border-separate border-spacing-0', tableWidthClassName)}>
        <caption className="sr-only">{t('chart.title')}</caption>
        <colgroup>
          <col className="w-[176px]" />
          {dates.map((date) => (
            <col key={date.toISOString()} className="w-[108px]" />
          ))}
        </colgroup>
        <thead className="sticky top-0 z-30">
          <tr>
            <th
              scope="col"
              className="sticky left-0 z-40 border-b border-r border-ink-100 bg-ink-950 px-4 py-3 text-left text-[11px] font-bold uppercase tracking-[0.14em] text-white"
            >
              {t('chart.room')}
            </th>
            {dates.map((date) => {
              const today = isCalendarToday(date)
              return (
                <th
                  key={date.toISOString()}
                  scope="col"
                  className={cn(
                    'border-b border-r px-2 py-2 text-center last:border-r-0',
                    today
                      ? 'border-siva-200 bg-siva-700 text-white'
                      : 'border-ink-100 bg-ink-950 text-white',
                  )}
                >
                  <span className="block text-[10px] font-bold uppercase tracking-[0.12em] opacity-70">
                    {formatWeekday(date, language)}
                  </span>
                  <span className="mt-0.5 block text-sm font-bold">
                    {formatDayMonth(date, language)}
                  </span>
                  {today ? (
                    <span className="mx-auto mt-1 block h-1 w-5 rounded-full bg-siva-200" />
                  ) : null}
                </th>
              )
            })}
          </tr>
        </thead>
        {roomsByType.map((group) => (
          <tbody key={group.roomType}>
            <tr>
              <th
                colSpan={dates.length + 1}
                scope="colgroup"
                className="border-b border-ink-100 bg-ink-50 px-4 py-2 text-left"
              >
                <span className="inline-flex items-center gap-2 text-xs font-bold text-ink-800">
                  <Sparkles className="h-3.5 w-3.5 text-siva-600" aria-hidden="true" />
                  {t(`roomTypes.${group.roomType}`)}
                  <span className="font-medium text-ink-600">
                    {t('chart.roomTypeCount', { count: group.rooms.length })}
                  </span>
                </span>
              </th>
            </tr>
            {group.rooms.map((room) => {
              const segments = buildRoomTimeline(room.id, bookings, dates)
              return (
                <tr key={room.id} className="group/row">
                  <th
                    scope="row"
                    className="sticky left-0 z-20 border-b border-r border-ink-100 bg-white px-3 py-2 text-left group-hover/row:bg-sand-50"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <span className="block text-sm font-extrabold tracking-tight text-ink-950">
                          {room.number}
                        </span>
                        <span className="block text-[10px] font-medium text-ink-600">
                          {t(`roomTypes.${room.roomType}`)}
                        </span>
                      </div>
                      <span
                        className={cn(
                          'max-w-[84px] truncate rounded-full px-2 py-1 text-[9px] font-bold ring-1',
                          HOUSEKEEPING_STYLES[room.housekeepingStatus],
                        )}
                        title={t(`housekeeping.${room.housekeepingStatus}`)}
                      >
                        {t(`housekeeping.${room.housekeepingStatus}`)}
                      </span>
                    </div>
                  </th>
                  {segments.flatMap((segment) => {
                    if (segment.kind === 'booking') {
                      return [
                        <td
                          key={segment.key}
                          colSpan={segment.span}
                          className="border-b border-r border-ink-100 bg-white p-1 last:border-r-0 group-hover/row:bg-sand-50"
                        >
                          <BookingBar
                            booking={segment.booking}
                            room={room}
                            clippedAtStart={segment.clippedAtStart}
                            clippedAtEnd={segment.clippedAtEnd}
                            onSelect={onBookingSelect}
                          />
                        </td>,
                      ]
                    }

                    return Array.from({ length: segment.span }, (_, offset) => {
                      const date = dates[segment.startIndex + offset]
                      return (
                        <td
                          key={`${segment.key}:${offset}`}
                          className={cn(
                            'h-[52px] border-b border-r border-ink-100 bg-white last:border-r-0 group-hover/row:bg-sand-50',
                            isCalendarToday(date) && 'bg-siva-50/60 group-hover/row:bg-siva-50',
                          )}
                          aria-label={t('chart.emptyAria', {
                            room: room.number,
                            date: formatLongDate(date, language),
                          })}
                        />
                      )
                    })
                  })}
                </tr>
              )
            })}
          </tbody>
        ))}
      </table>
    </div>
  )
}
