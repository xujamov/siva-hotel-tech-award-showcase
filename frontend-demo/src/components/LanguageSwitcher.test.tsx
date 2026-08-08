// @vitest-environment jsdom

import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { i18n } from '@/i18n/i18n'
import { LanguageSwitcher } from './LanguageSwitcher'

describe('LanguageSwitcher', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('uz')
    document.documentElement.lang = 'uz'
  })

  it('switches the interface language from Uzbek to English', async () => {
    render(<LanguageSwitcher />)

    fireEvent.click(screen.getByRole('button', { name: 'English' }))

    await waitFor(() => {
      expect(i18n.resolvedLanguage).toBe('en')
      expect(document.documentElement.lang).toBe('en')
      expect(screen.getByRole('button', { name: 'English' }).getAttribute('aria-pressed')).toBe(
        'true',
      )
    })
  })
})
