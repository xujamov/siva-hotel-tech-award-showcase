import { useTranslation } from 'react-i18next'
import type { BookingStatus } from '../types'

interface LegendItem {
  status: BookingStatus
  colorClassName: string
}

const LEGEND_ITEMS: LegendItem[] = [
  { status: 'arriving', colorClassName: 'bg-amber-400' },
  { status: 'checkedIn', colorClassName: 'bg-emerald-500' },
  { status: 'confirmed', colorClassName: 'bg-indigo-500' },
  { status: 'checkedOut', colorClassName: 'bg-slate-400' },
]

export function TapeChartLegend() {
  const { t } = useTranslation()

  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2" aria-label={t('chart.title')}>
      {LEGEND_ITEMS.map((item) => (
        <div key={item.status} className="flex items-center gap-2 text-xs font-medium text-ink-600">
          <span className={`h-2.5 w-2.5 rounded-full ring-2 ring-white ${item.colorClassName}`} />
          <span>{t(`status.${item.status}`)}</span>
        </div>
      ))}
    </div>
  )
}
