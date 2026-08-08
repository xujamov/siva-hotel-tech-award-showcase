// @vitest-environment jsdom

import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import '@/i18n/i18n'
import { TapeChartPage } from './TapeChartPage'

describe('TapeChartPage interactions', () => {
  it('opens synthetic reservation details from a booking block', async () => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    })

    render(
      <QueryClientProvider client={queryClient}>
        <TapeChartPage />
      </QueryClientProvider>,
    )

    const reservation = await screen.findByRole('button', { name: /Azizbek Rahimov/ })
    reservation.focus()
    fireEvent.click(reservation)

    expect(screen.getByRole('dialog')).toBeTruthy()
    expect(screen.getAllByText('SVA-26048').length).toBeGreaterThan(0)
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Yopish' }))

    fireEvent.keyDown(document, { key: 'Escape' })

    expect(screen.queryByRole('dialog')).toBeNull()
    expect(document.activeElement).toBe(reservation)
  })
})
