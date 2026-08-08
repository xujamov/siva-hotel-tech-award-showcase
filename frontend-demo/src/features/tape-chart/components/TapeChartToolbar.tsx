import { CalendarDays, ChevronLeft, ChevronRight, RefreshCw } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/utils/cn'
import { toIsoDate } from '../utils/dates'

export type ViewDayCount = 7 | 14

interface TapeChartToolbarProps {
  startDate: Date
  viewDays: ViewDayCount
  dateRangeLabel: string
  updatedLabel: string
  isRefreshing: boolean
  onStartDateChange: (date: Date) => void
  onPrevious: () => void
  onNext: () => void
  onToday: () => void
  onRefresh: () => void
  onViewDaysChange: (days: ViewDayCount) => void
}

const VIEW_OPTIONS: ViewDayCount[] = [7, 14]

const iconButtonClassName =
  'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-ink-200 bg-white text-ink-600 shadow-sm transition hover:border-siva-300 hover:bg-siva-50 hover:text-siva-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-siva-500'

export function TapeChartToolbar({
  startDate,
  viewDays,
  dateRangeLabel,
  updatedLabel,
  isRefreshing,
  onStartDateChange,
  onPrevious,
  onNext,
  onToday,
  onRefresh,
  onViewDaysChange,
}: TapeChartToolbarProps) {
  const { t } = useTranslation()

  return (
    <div className="flex flex-col gap-4 border-b border-ink-100 bg-white px-4 py-4 lg:flex-row lg:items-center lg:justify-between">
      <div className="flex min-w-0 items-center gap-2">
        <button
          type="button"
          onClick={onPrevious}
          className={iconButtonClassName}
          aria-label={t('actions.previousPeriod')}
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={onToday}
          className="h-10 rounded-xl border border-ink-200 bg-white px-3 text-xs font-bold text-ink-700 shadow-sm transition hover:border-siva-300 hover:bg-siva-50 hover:text-siva-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-siva-500"
        >
          {t('actions.today')}
        </button>
        <button
          type="button"
          onClick={onNext}
          className={iconButtonClassName}
          aria-label={t('actions.nextPeriod')}
        >
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </button>
        <div className="ml-1 min-w-0">
          <p className="truncate text-sm font-extrabold text-ink-950">{dateRangeLabel}</p>
          <p className="mt-0.5 truncate text-[10px] font-medium text-ink-600">{updatedLabel}</p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <label className="relative flex h-10 items-center rounded-xl border border-ink-200 bg-white pl-3 pr-2 text-ink-600 shadow-sm focus-within:ring-2 focus-within:ring-siva-500">
          <CalendarDays className="h-4 w-4" aria-hidden="true" />
          <span className="sr-only">{t('actions.selectDate')}</span>
          <input
            type="date"
            value={toIsoDate(startDate)}
            onChange={(event) => {
              if (!event.target.value) return
              onStartDateChange(new Date(`${event.target.value}T00:00:00`))
            }}
            className="h-full min-w-0 border-0 bg-transparent px-2 text-xs font-semibold text-ink-700 outline-none"
            aria-label={t('actions.selectDate')}
          />
        </label>

        <div className="flex h-10 items-center rounded-xl border border-ink-200 bg-ink-50 p-1" role="group">
          {VIEW_OPTIONS.map((days) => (
            <button
              key={days}
              type="button"
              onClick={() => onViewDaysChange(days)}
              className={cn(
                'h-8 rounded-lg px-3 text-[11px] font-bold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-siva-500',
                viewDays === days
                  ? 'bg-white text-siva-800 shadow-sm ring-1 ring-ink-100'
                  : 'text-ink-600 hover:text-ink-900',
              )}
              aria-pressed={viewDays === days}
            >
              {t('actions.viewDays', { count: days })}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={onRefresh}
          className={iconButtonClassName}
          aria-label={t('actions.refresh')}
        >
          <RefreshCw className={cn('h-4 w-4', isRefreshing && 'animate-spin')} aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}
