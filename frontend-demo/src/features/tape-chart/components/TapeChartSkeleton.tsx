import { useTranslation } from 'react-i18next'

export function TapeChartSkeleton() {
  const { t } = useTranslation()

  return (
    <div className="animate-pulse p-4" role="status" aria-label={t('chart.loading')}>
      <span className="sr-only">{t('chart.loading')}</span>
      <div className="h-12 rounded-xl bg-ink-100" />
      <div className="mt-3 space-y-2">
        {['a', 'b', 'c', 'd', 'e', 'f'].map((key) => (
          <div key={key} className="grid grid-cols-[160px_1fr] gap-2">
            <div className="h-12 rounded-lg bg-ink-100" />
            <div className="h-12 rounded-lg bg-ink-50" />
          </div>
        ))}
      </div>
    </div>
  )
}
