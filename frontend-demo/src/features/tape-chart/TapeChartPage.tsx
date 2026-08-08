import { Building2, MapPin, ShieldCheck } from 'lucide-react'
import { useCallback, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useTapeChart } from '@/api/useTapeChart'
import { LanguageSwitcher } from '@/components/LanguageSwitcher'
import { resolveSupportedLanguage } from '@/i18n/i18n'
import type { Booking } from './types'
import { BookingDetailsDialog } from './components/BookingDetailsDialog'
import { OperationalSummary } from './components/OperationalSummary'
import { TapeChartGrid } from './components/TapeChartGrid'
import { TapeChartLegend } from './components/TapeChartLegend'
import { TapeChartSkeleton } from './components/TapeChartSkeleton'
import { TapeChartToolbar, type ViewDayCount } from './components/TapeChartToolbar'
import {
  buildDateRange,
  formatClockTime,
  formatDateRange,
  getToday,
  shiftDateWindow,
  toIsoDate,
} from './utils/dates'
import { computeOperationalSummary } from './utils/summary'

export function TapeChartPage() {
  const { t, i18n } = useTranslation()
  const language = resolveSupportedLanguage(i18n.resolvedLanguage)
  const [startDate, setStartDate] = useState<Date>(() => getToday())
  const [viewDays, setViewDays] = useState<ViewDayCount>(7)
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null)
  const closeBookingDialog = useCallback(() => setSelectedBooking(null), [setSelectedBooking])
  const { data, isLoading, isError, isFetching, refetch } = useTapeChart()

  const dates = useMemo(() => buildDateRange(startDate, viewDays), [startDate, viewDays])
  const endDate = dates[dates.length - 1] ?? startDate
  const dateRangeLabel = formatDateRange(startDate, endDate, language)
  const rooms = useMemo(() => data?.rooms ?? [], [data?.rooms])
  const bookings = useMemo(() => data?.bookings ?? [], [data?.bookings])
  const summary = useMemo(
    () => computeOperationalSummary(rooms, bookings, toIsoDate(getToday())),
    [bookings, rooms],
  )
  const selectedRoom = selectedBooking
    ? rooms.find((room) => room.id === selectedBooking.roomId)
    : undefined
  const updatedAt = data ? new Date(data.generatedAt) : new Date()
  const updatedLabel = t('chart.updated', { time: formatClockTime(updatedAt, language) })

  return (
    <div className="min-h-screen bg-sand-50 text-ink-950">
      <header className="relative overflow-hidden bg-siva-950 pb-20 text-white">
        <div className="pointer-events-none absolute inset-0 bg-hero-pattern opacity-80" />
        <div className="relative mx-auto max-w-[1480px] px-4 sm:px-6 lg:px-8">
          <nav className="flex items-center justify-between border-b border-white/10 py-4" aria-label={t('app.brand')}>
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-siva-400 text-siva-950 shadow-lg shadow-siva-950/30">
                <Building2 className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-lg font-black tracking-[0.16em]">{t('app.brand')}</p>
                <p className="hidden text-[10px] font-medium text-siva-200 sm:block">
                  {t('app.brandSubtitle')}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <span className="hidden items-center gap-2 rounded-full border border-siva-300/20 bg-siva-400/10 px-3 py-1.5 text-[10px] font-bold text-siva-100 md:flex">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                {t('demo.synthetic')}
              </span>
              <LanguageSwitcher />
            </div>
          </nav>

          <div className="grid gap-6 pb-2 pt-10 lg:grid-cols-[1fr_auto] lg:items-end lg:pt-14">
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-siva-300/20 bg-white/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-siva-100 backdrop-blur">
                <span className="h-1.5 w-1.5 rounded-full bg-siva-300 shadow-[0_0_0_4px_rgba(110,231,204,0.14)]" />
                {t('demo.badge')}
              </div>
              <p className="mt-6 text-xs font-bold uppercase tracking-[0.18em] text-siva-300">
                {t('header.eyebrow')}
              </p>
              <h1 className="mt-2 text-4xl font-black tracking-[-0.04em] sm:text-5xl lg:text-6xl">
                {t('header.title')}
              </h1>
              <p className="mt-4 max-w-2xl text-sm leading-6 text-siva-100/80 sm:text-base">
                {t('header.description')}
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur-sm lg:min-w-72">
              <p className="text-sm font-extrabold">{t('header.hotelName')}</p>
              <p className="mt-1 flex items-center gap-1.5 text-xs text-siva-200">
                <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                {t('header.location')}
              </p>
            </div>
          </div>
        </div>
      </header>

      <main className="relative mx-auto -mt-12 max-w-[1480px] px-4 pb-10 sm:px-6 lg:px-8">
        {isLoading ? (
          <div className="rounded-3xl border border-ink-100 bg-white p-4 shadow-card">
            <TapeChartSkeleton />
          </div>
        ) : isError || !data ? (
          <section className="rounded-3xl border border-rose-100 bg-white p-8 text-center shadow-card">
            <h2 className="text-lg font-extrabold text-ink-950">{t('errors.title')}</h2>
            <p className="mt-2 text-sm text-ink-600">{t('errors.description')}</p>
            <button
              type="button"
              onClick={() => void refetch()}
              className="mt-5 rounded-xl bg-siva-700 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-siva-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-siva-500 focus-visible:ring-offset-2"
            >
              {t('actions.retry')}
            </button>
          </section>
        ) : (
          <div className="space-y-5">
            <OperationalSummary summary={summary} />

            <section className="overflow-hidden rounded-3xl border border-ink-100 bg-white shadow-card" aria-labelledby="tape-chart-title">
              <div className="flex flex-col gap-4 border-b border-ink-100 px-5 py-5 md:flex-row md:items-center md:justify-between">
                <div>
                  <h2 id="tape-chart-title" className="text-lg font-extrabold tracking-tight text-ink-950">
                    {t('chart.title')}
                  </h2>
                  <p className="mt-1 text-xs leading-5 text-ink-600">{t('chart.description')}</p>
                </div>
                <TapeChartLegend />
              </div>

              <TapeChartToolbar
                startDate={startDate}
                viewDays={viewDays}
                dateRangeLabel={dateRangeLabel}
                updatedLabel={updatedLabel}
                isRefreshing={isFetching}
                onStartDateChange={setStartDate}
                onPrevious={() => setStartDate((current) => shiftDateWindow(current, -1, viewDays))}
                onNext={() => setStartDate((current) => shiftDateWindow(current, 1, viewDays))}
                onToday={() => setStartDate(getToday())}
                onRefresh={() => void refetch()}
                onViewDaysChange={setViewDays}
              />

              <TapeChartGrid
                rooms={rooms}
                bookings={bookings}
                dates={dates}
                onBookingSelect={setSelectedBooking}
              />
            </section>
          </div>
        )}
      </main>

      <footer className="border-t border-ink-100 bg-white px-4 py-6 text-center text-xs font-medium text-ink-600">
        {t('footer.readOnly')}
      </footer>

      {selectedBooking ? (
        <BookingDetailsDialog
          booking={selectedBooking}
          room={selectedRoom}
          onClose={closeBookingDialog}
        />
      ) : null}
    </div>
  )
}
