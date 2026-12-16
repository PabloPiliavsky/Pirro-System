// =============================================================================
// PIRRO-SYSTEM — TESTS UNITARIOS Y UI: FEATURE 013 HARDENING & PWA
// Anchored to REQ-PRD-004
// =============================================================================
import { describe, expect, test, vi } from 'vitest'
import { render, screen, act } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ErrorBoundary } from '@/components/shared/ErrorBoundary'
import { OfflineStatusBanner } from '@/components/shared/OfflineStatusBanner'

function BoomComponent({ shouldThrow }) {
  if (shouldThrow) {
    throw new Error('Falla simulada de renderizado')
  }
  return <div data-testid="safe-child">Contenido seguro</div>
}

describe('Feature 013: ErrorBoundary y OfflineStatusBanner', () => {
  test('REQ-PRD-004: ErrorBoundary captura errores de renderizado y permite recuperar', async () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    const onReset = vi.fn()
    const user = userEvent.setup()

    const { rerender } = render(
      <ErrorBoundary onReset={onReset}>
        <BoomComponent shouldThrow={true} />
      </ErrorBoundary>
    )

    expect(screen.getByTestId('app-error-boundary')).toBeInTheDocument()
    expect(screen.getByText(/ocurrió un error inesperado/i)).toBeInTheDocument()

    rerender(
      <ErrorBoundary onReset={onReset}>
        <BoomComponent shouldThrow={false} />
      </ErrorBoundary>
    )

    await user.click(screen.getByRole('button', { name: /recargar aplicación/i }))
    expect(onReset).toHaveBeenCalledTimes(1)
    expect(screen.getByTestId('safe-child')).toBeInTheDocument()

    consoleSpy.mockRestore()
  })

  test('REQ-PRD-004: OfflineStatusBanner aparece al perder conexión y desaparece al reconectar', () => {
    render(<OfflineStatusBanner />)

    expect(screen.queryByTestId('offline-status-banner')).not.toBeInTheDocument()

    act(() => {
      window.dispatchEvent(new Event('offline'))
    })
    expect(screen.getByTestId('offline-status-banner')).toBeInTheDocument()

    act(() => {
      window.dispatchEvent(new Event('online'))
    })
    expect(screen.queryByTestId('offline-status-banner')).not.toBeInTheDocument()
  })
})
