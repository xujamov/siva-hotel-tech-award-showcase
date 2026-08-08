import { CalendarDays, CircleUserRound, CreditCard, Hash, Hotel, UsersRound, X } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { resolveSupportedLanguage } from '@/i18n/i18n'
import { cn } from '@/utils/cn'
import type { Booking, BookingStatus, Room } from '../types'
import { formatDateRange, formatMoney, fromIsoDate } from '../utils/dates'
import { bookingNightCount } from '../utils/layout'

interface BookingDetailsDialogProps {
  booking: Booking
  room: Room | undefined
  onClose: () => void
}

interface DetailRowProps {
  icon: typeof CalendarDays
  label: string
  value: string
  supportingText?: string
}

const STATUS_STYLES: Record<BookingStatus, string> = {
  arriving: 'bg-amber-100 text-amber-800 ring-amber-200',
  checkedIn: 'bg-emerald-100 text-emerald-800 ring-emerald-200',
  confirmed: 'bg-indigo-100 text-indigo-800 ring-indigo-200',
  checkedOut: 'bg-slate-100 text-slate-700 ring-slate-200',
}

function DetailRow({ icon: Icon, label, value, supportingText }: DetailRowProps) {
  return (
    <div className="flex gap-3 rounded-xl border border-ink-100 bg-ink-50/60 p-3">
      <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-siva-700 shadow-sm ring-1 ring-ink-100">
        <Icon className="h-4 w-4" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <dt className="text-[10px] font-bold uppercase tracking-[0.12em] text-ink-600">{label}</dt>
        <dd className="mt-0.5 truncate text-sm font-bold text-ink-900">{value}</dd>
        {supportingText ? <p className="mt-0.5 text-xs text-ink-600">{supportingText}</p> : null}
      </div>
    </div>
  )
}

export function BookingDetailsDialog({ booking, room, onClose }: BookingDetailsDialogProps) {
  const { t, i18n } = useTranslation()
  const language = resolveSupportedLanguage(i18n.resolvedLanguage)
  const dialogRef = useRef<HTMLElement>(null)
  const closeButtonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const previouslyFocused = document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null
    const dialog = dialogRef.current

    closeButtonRef.current?.focus()

    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
        return
      }

      if (event.key !== 'Tab' || !dialog) return

      const focusableElements = Array.from(
        dialog.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((element) => !element.hasAttribute('hidden'))

      const firstElement = focusableElements[0]
      const lastElement = focusableElements.at(-1)
      if (!firstElement || !lastElement) {
        event.preventDefault()
        dialog.focus()
        return
      }

      if (event.shiftKey && document.activeElement === firstElement) {
        event.preventDefault()
        lastElement.focus()
      } else if (!event.shiftKey && document.activeElement === lastElement) {
        event.preventDefault()
        firstElement.focus()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      previouslyFocused?.focus()
    }
  }, [onClose])

  const stay = formatDateRange(
    fromIsoDate(booking.checkInDate),
    fromIsoDate(booking.checkOutDate),
    language,
  )
  const roomLabel = room
    ? `${room.number} · ${t(`roomTypes.${room.roomType}`)}`
    : booking.roomId

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-ink-950/45 p-0 backdrop-blur-[2px] sm:items-center sm:p-6"
      role="presentation"
      onMouseDown={(event) => {
        if (event.currentTarget === event.target) onClose()
      }}
    >
      <section
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="booking-dialog-title"
        tabIndex={-1}
        className="max-h-[92vh] w-full overflow-y-auto rounded-t-3xl bg-white shadow-2xl sm:max-w-xl sm:rounded-3xl"
      >
        <header className="flex items-start justify-between gap-4 border-b border-ink-100 px-5 py-5 sm:px-6">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 id="booking-dialog-title" className="text-xl font-extrabold tracking-tight text-ink-950">
                {t('details.title')}
              </h2>
              <span
                className={cn(
                  'rounded-full px-2.5 py-1 text-[10px] font-bold ring-1',
                  STATUS_STYLES[booking.status],
                )}
              >
                {t(`status.${booking.status}`)}
              </span>
            </div>
            <p className="mt-1 text-sm text-ink-600">{booking.confirmationNumber}</p>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-ink-100 bg-white text-ink-500 transition hover:bg-ink-50 hover:text-ink-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-siva-500"
            aria-label={t('actions.close')}
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </header>

        <div className="px-5 py-5 sm:px-6">
          <div className="rounded-2xl bg-gradient-to-br from-siva-950 to-siva-800 p-5 text-white shadow-lift">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/10 ring-1 ring-white/15">
                <CircleUserRound className="h-6 w-6 text-siva-100" aria-hidden="true" />
              </span>
              <div>
                <p className="text-xs font-semibold text-siva-200">{t('details.guest')}</p>
                <p className="text-lg font-extrabold">{booking.guestName}</p>
              </div>
            </div>
          </div>

          <dl className="mt-4 grid gap-3 sm:grid-cols-2">
            <DetailRow
              icon={CalendarDays}
              label={t('details.stay')}
              value={stay}
              supportingText={t('details.nightCount', { count: bookingNightCount(booking) })}
            />
            <DetailRow icon={Hotel} label={t('details.room')} value={roomLabel} />
            <DetailRow
              icon={UsersRound}
              label={t('details.guests')}
              value={t('details.guestCount', {
                adults: booking.adults,
                children: booking.children,
              })}
            />
            <DetailRow
              icon={CreditCard}
              label={t('details.balance')}
              value={formatMoney(booking.balanceDue, booking.currency, language)}
            />
            <DetailRow
              icon={Hash}
              label={t('details.reservation')}
              value={booking.confirmationNumber}
            />
            <DetailRow
              icon={CircleUserRound}
              label={t('details.source')}
              value={t(`sources.${booking.source}`)}
            />
          </dl>

          <p className="mt-4 rounded-xl border border-siva-100 bg-siva-50 px-4 py-3 text-xs leading-5 text-siva-800">
            {t('details.syntheticNotice')}
          </p>
        </div>
      </section>
    </div>
  )
}
