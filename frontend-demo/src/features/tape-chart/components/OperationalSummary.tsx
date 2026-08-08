import {
  ArrowDownToLine,
  ArrowUpFromLine,
  BedDouble,
  CircleAlert,
  Gauge,
  type LucideIcon,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { OperationalSummary as OperationalSummaryData } from '../types'

interface OperationalSummaryProps {
  summary: OperationalSummaryData
}

interface SummaryCard {
  key: string
  titleKey: string
  hintKey: string
  value: string
  hintOptions?: Record<string, number>
  icon: LucideIcon
  iconClassName: string
}

export function OperationalSummary({ summary }: OperationalSummaryProps) {
  const { t } = useTranslation()
  const cards: SummaryCard[] = [
    {
      key: 'occupancy',
      titleKey: 'summary.occupancy',
      hintKey: 'summary.occupancyHint',
      value: `${summary.occupancyPercent}%`,
      hintOptions: { occupied: summary.occupiedRooms, sellable: summary.sellableRooms },
      icon: Gauge,
      iconClassName: 'bg-siva-50 text-siva-700 ring-siva-100',
    },
    {
      key: 'arrivals',
      titleKey: 'summary.arrivals',
      hintKey: 'summary.arrivalsHint',
      value: String(summary.arrivals),
      hintOptions: { count: summary.arrivals },
      icon: ArrowDownToLine,
      iconClassName: 'bg-amber-50 text-amber-700 ring-amber-100',
    },
    {
      key: 'departures',
      titleKey: 'summary.departures',
      hintKey: 'summary.departuresHint',
      value: String(summary.departures),
      hintOptions: { count: summary.departures },
      icon: ArrowUpFromLine,
      iconClassName: 'bg-sky-50 text-sky-700 ring-sky-100',
    },
    {
      key: 'available',
      titleKey: 'summary.available',
      hintKey: 'summary.availableHint',
      value: String(summary.availableRooms),
      icon: BedDouble,
      iconClassName: 'bg-indigo-50 text-indigo-700 ring-indigo-100',
    },
    {
      key: 'attention',
      titleKey: 'summary.attention',
      hintKey: 'summary.attentionHint',
      value: String(summary.needsAttention),
      icon: CircleAlert,
      iconClassName: 'bg-rose-50 text-rose-700 ring-rose-100',
    },
  ]

  return (
    <section aria-labelledby="summary-title">
      <h2 id="summary-title" className="sr-only">
        {t('summary.sectionLabel')}
      </h2>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        {cards.map((card) => {
          const Icon = card.icon
          return (
            <article
              key={card.key}
              className="group rounded-2xl border border-ink-100 bg-white p-4 shadow-card transition duration-200 hover:-translate-y-0.5 hover:shadow-lift"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-600">
                    {t(card.titleKey)}
                  </p>
                  <p className="mt-2 text-2xl font-bold tracking-tight text-ink-950 sm:text-3xl">
                    {card.value}
                  </p>
                </div>
                <span className={`rounded-xl p-2 ring-1 ${card.iconClassName}`}>
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>
              <p className="mt-3 line-clamp-2 text-xs leading-5 text-ink-600">
                {t(card.hintKey, card.hintOptions)}
              </p>
            </article>
          )
        })}
      </div>
    </section>
  )
}
