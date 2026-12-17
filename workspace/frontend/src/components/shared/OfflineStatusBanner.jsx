// Anchored to REQ-PRD-004
import { useEffect, useState } from 'react'
import { WifiOff } from 'lucide-react'

export function OfflineStatusBanner() {
  const [isOnline, setIsOnline] = useState(() =>
    typeof navigator === 'undefined' ? true : navigator.onLine
  )

  useEffect(() => {
    const handleOnline = () => setIsOnline(true)
    const handleOffline = () => setIsOnline(false)

    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)
    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [])

  if (isOnline) return null

  return (
    <div
      role="status"
      aria-live="polite"
      data-testid="offline-status-banner"
      className="sticky top-0 z-50 w-full bg-amber-500/15 border-b border-amber-500/30 backdrop-blur px-4 py-2 text-center text-xs font-semibold text-amber-700 dark:text-amber-300 flex items-center justify-center gap-2"
    >
      <WifiOff className="size-3.5 shrink-0" />
      <span>Sin conexión a internet. Tus borradores locales siguen guardados en el dispositivo.</span>
    </div>
  )
}

export default OfflineStatusBanner
