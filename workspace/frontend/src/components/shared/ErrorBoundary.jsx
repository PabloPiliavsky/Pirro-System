// Anchored to REQ-PRD-004
import { Component } from 'react'
import { AlertTriangle, RefreshCw } from 'lucide-react'
import { Button } from '@/components/ui/button'

export class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch(error, info) {
    if (import.meta.env.DEV) {
      console.error('[ErrorBoundary]', error, info)
    }
  }

  handleReload = () => {
    this.setState({ hasError: false })
    if (typeof this.props.onReset === 'function') {
      this.props.onReset()
      return
    }
    window.location.reload()
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          role="alert"
          data-testid="app-error-boundary"
          className="min-h-screen flex items-center justify-center bg-background text-foreground p-6"
        >
          <div className="max-w-md w-full rounded-2xl border border-border bg-card p-6 text-center shadow-lg space-y-4">
            <div className="mx-auto size-12 rounded-2xl bg-rose-500/15 text-rose-700 dark:text-rose-400 flex items-center justify-center">
              <AlertTriangle className="size-6" />
            </div>
            <div className="space-y-1">
              <h1 className="text-lg font-black tracking-tight">Ocurrió un error inesperado</h1>
              <p className="text-xs text-muted-foreground">
                Tus borradores locales de entrenamiento siguen guardados en este dispositivo.
              </p>
            </div>
            <Button
              type="button"
              onClick={this.handleReload}
              className="w-full gap-2 cursor-pointer"
            >
              <RefreshCw className="size-4" />
              <span>Recargar aplicación</span>
            </Button>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}

export default ErrorBoundary
