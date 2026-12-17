// Anchored to REQ-TMR-001, REQ-TMR-002, REQ-TMR-003, REQ-TMR-004
import { useState } from 'react'
import { Timer, Play, Pause, RotateCcw, Volume2, VolumeX, Settings2, CheckCircle2 } from 'lucide-react'
import { HStack } from '@/components/ui/HStack'
import { VStack } from '@/components/ui/VStack'
import { REST_TIMER_PRESETS, MIN_REST_SECONDS, MAX_REST_SECONDS } from '../hooks/useRestTimer'
import { formatTimerSeconds } from '../utils/lastMarkUtils'

export function RestTimerFloatingBar({ timer }) {
  const [showConfig, setShowConfig] = useState(false)
  const [customInput, setCustomInput] = useState(String(timer.defaultDuration))

  const progressPct =
    timer.totalSeconds > 0
      ? Math.min(100, Math.max(0, (timer.remainingSeconds / timer.totalSeconds) * 100))
      : 0

  const handleApplyCustom = (e) => {
    e.preventDefault()
    const parsed = Number(customInput)
    if (!Number.isFinite(parsed)) return
    timer.setDefaultDuration(parsed)
    timer.start(parsed)
    setShowConfig(false)
  }

  return (
    <div
      data-testid="rest-timer-bar"
      className={`sticky top-16 z-30 rounded-2xl border p-3 shadow-md backdrop-blur-md transition-colors ${
        timer.status === 'finished'
          ? 'border-emerald-500/50 bg-emerald-500/15'
          : 'border-border bg-card/95'
      }`}
    >
      <VStack className="gap-2.5">
        <HStack justify="between" align="center" className="gap-2 flex-wrap">
          <HStack align="center" className="gap-2">
            {timer.status === 'finished' ? (
              <CheckCircle2 className="size-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
            ) : (
              <Timer className="size-4 text-primary shrink-0" />
            )}
            <span className="text-xs font-bold text-foreground">
              {timer.status === 'finished'
                ? '¡Descanso terminado! Siguiente serie'
                : 'Descanso entre series'}
            </span>
          </HStack>

          <HStack align="center" className="gap-1.5">
            <span
              data-testid="rest-timer-display"
              className={`font-mono text-sm font-black px-2 py-0.5 rounded-md ${
                timer.status === 'running'
                  ? 'bg-primary/15 text-primary'
                  : timer.status === 'finished'
                  ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-400'
                  : 'bg-secondary text-foreground'
              }`}
            >
              {formatTimerSeconds(timer.remainingSeconds)}
            </span>

            <button
              type="button"
              onClick={timer.toggleSound}
              aria-label={timer.soundEnabled ? 'Silenciar sonido' : 'Activar sonido'}
              className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary transition cursor-pointer"
            >
              {timer.soundEnabled ? <Volume2 className="size-3.5" /> : <VolumeX className="size-3.5" />}
            </button>

            <button
              type="button"
              onClick={() => {
                setCustomInput(String(timer.defaultDuration))
                setShowConfig((prev) => !prev)
              }}
              aria-label="Configurar temporizador"
              className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary transition cursor-pointer"
            >
              <Settings2 className="size-3.5" />
            </button>
          </HStack>
        </HStack>

        {(timer.status === 'running' || timer.status === 'paused') && (
          <>
            <div className="h-1.5 w-full rounded-full bg-secondary overflow-hidden">
              <div
                className="h-full bg-primary transition-all duration-200"
                style={{ width: `${progressPct}%` }}
              />
            </div>

            <HStack align="center" justify="between" className="gap-2 flex-wrap">
              <HStack className="gap-1.5">
                <button
                  type="button"
                  onClick={() => timer.addSeconds(-15)}
                  className="px-2.5 py-1 rounded-lg bg-secondary hover:bg-secondary/80 text-xs font-bold text-foreground cursor-pointer"
                >
                  -15s
                </button>
                <button
                  type="button"
                  onClick={() => timer.addSeconds(15)}
                  className="px-2.5 py-1 rounded-lg bg-secondary hover:bg-secondary/80 text-xs font-bold text-foreground cursor-pointer"
                >
                  +15s
                </button>
              </HStack>

              <HStack className="gap-1.5">
                {timer.status === 'running' ? (
                  <button
                    type="button"
                    onClick={timer.pause}
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-secondary hover:bg-secondary/80 text-xs font-bold text-foreground cursor-pointer"
                  >
                    <Pause className="size-3.5" />
                    Pausar
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={timer.resume}
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-primary text-primary-foreground text-xs font-bold cursor-pointer"
                  >
                    <Play className="size-3.5" />
                    Reanudar
                  </button>
                )}

                <button
                  type="button"
                  onClick={timer.reset}
                  aria-label="Reiniciar temporizador"
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-secondary hover:bg-secondary/80 text-xs font-semibold text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  <RotateCcw className="size-3.5" />
                </button>
              </HStack>
            </HStack>
          </>
        )}

        {timer.status === 'idle' && (
          <HStack align="center" className="gap-1.5 flex-wrap">
            {REST_TIMER_PRESETS.map((sec) => (
              <button
                key={sec}
                type="button"
                onClick={() => {
                  timer.setDefaultDuration(sec)
                  timer.start(sec)
                }}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold border transition cursor-pointer ${
                  timer.defaultDuration === sec
                    ? 'bg-primary/15 border-primary/40 text-primary'
                    : 'bg-secondary/60 border-border text-muted-foreground hover:text-foreground'
                }`}
              >
                {sec}s
              </button>
            ))}

            <button
              type="button"
              onClick={() => timer.start()}
              className="ml-auto inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-primary text-primary-foreground text-xs font-bold cursor-pointer"
            >
              <Play className="size-3.5" />
              Iniciar
            </button>
          </HStack>
        )}

        {timer.status === 'finished' && (
          <HStack justify="end" className="gap-2">
            <button
              type="button"
              onClick={() => timer.start()}
              className="px-3 py-1 rounded-lg bg-secondary hover:bg-secondary/80 text-xs font-bold text-foreground cursor-pointer"
            >
              Repetir ({timer.defaultDuration}s)
            </button>
            <button
              type="button"
              onClick={timer.dismissFinished}
              className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer"
            >
              Listo
            </button>
          </HStack>
        )}

        {showConfig && (
          <form
            onSubmit={handleApplyCustom}
            className="pt-2 border-t border-border flex flex-wrap items-center justify-between gap-2"
          >
            <label className="inline-flex items-center gap-1.5 text-xs text-muted-foreground cursor-pointer">
              <input
                type="checkbox"
                checked={timer.autoStart}
                onChange={timer.toggleAutoStart}
                className="accent-primary"
              />
              Auto-iniciar al confirmar serie
            </label>

            <HStack align="center" className="gap-1.5">
              <input
                type="number"
                min={MIN_REST_SECONDS}
                max={MAX_REST_SECONDS}
                value={customInput}
                onChange={(e) => setCustomInput(e.target.value)}
                aria-label="Segundos personalizados"
                className="w-20 rounded-lg border border-border bg-background px-2 py-1 text-xs text-foreground"
              />
              <button
                type="submit"
                className="px-2.5 py-1 rounded-lg bg-primary text-primary-foreground text-xs font-bold cursor-pointer"
              >
                Usar (s)
              </button>
            </HStack>
          </form>
        )}
      </VStack>
    </div>
  )
}
