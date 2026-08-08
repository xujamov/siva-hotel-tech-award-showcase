import { useQuery, type UseQueryResult } from '@tanstack/react-query'
import type { TapeChartSnapshot } from '@/features/tape-chart/types'
import { fetchTapeChartSnapshot } from './mockTapeChartApi'

export const tapeChartKeys = {
  all: ['showcase', 'tape-chart'] as const,
  snapshot: () => [...tapeChartKeys.all, 'snapshot'] as const,
}

export function useTapeChart(): UseQueryResult<TapeChartSnapshot, Error> {
  return useQuery({
    queryKey: tapeChartKeys.snapshot(),
    queryFn: ({ signal }) => fetchTapeChartSnapshot(signal),
    staleTime: 60_000,
  })
}
