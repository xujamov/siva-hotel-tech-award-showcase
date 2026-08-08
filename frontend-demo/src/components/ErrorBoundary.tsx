import { Component, type ErrorInfo, type ReactNode } from 'react'
import { CircleAlert } from 'lucide-react'
import { useTranslation } from 'react-i18next'

interface ErrorBoundaryProps {
  children: ReactNode
  fallback: ReactNode
}

interface ErrorBoundaryState {
  hasError: boolean
}

class ErrorBoundaryCore extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true }
  }

  componentDidCatch(_error: Error, _errorInfo: ErrorInfo): void {
    // A production host can connect privacy-safe monitoring at this boundary.
  }

  render(): ReactNode {
    return this.state.hasError ? this.props.fallback : this.props.children
  }
}

export function ErrorBoundary({ children }: { children: ReactNode }) {
  const { t } = useTranslation()
  const fallback = (
    <main className="flex min-h-screen items-center justify-center bg-sand-50 p-6">
      <section className="w-full max-w-md rounded-3xl border border-rose-100 bg-white p-8 text-center shadow-card">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-700 ring-1 ring-rose-100">
          <CircleAlert className="h-6 w-6" aria-hidden="true" />
        </span>
        <h1 className="mt-5 text-xl font-extrabold tracking-tight text-ink-950">
          {t('errors.unexpectedTitle')}
        </h1>
        <p className="mt-2 text-sm leading-6 text-ink-600">{t('errors.unexpectedDescription')}</p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="mt-6 rounded-xl bg-siva-700 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-siva-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-siva-500 focus-visible:ring-offset-2"
        >
          {t('errors.reload')}
        </button>
      </section>
    </main>
  )

  return <ErrorBoundaryCore fallback={fallback}>{children}</ErrorBoundaryCore>
}
