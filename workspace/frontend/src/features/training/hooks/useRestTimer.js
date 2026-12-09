// Anchored to REQ-TMR-001, REQ-TMR-002, REQ-TMR-003, REQ-TMR-004
import { useState, useEffect, useRef, useCallback } from 'react'

export const REST_TIMER_PRESETS = [45, 60, 90, 120]
export const MIN_REST_SECONDS = 10
export const MAX_REST_SECONDS = 600
const STORAGE_KEY_PREFS = 'pirro_rest_timer_prefs_v1'

function clampDuration(seconds) {
  const num = Math.round(Number(seconds))
  if (!Number.isFinite(num)) return 90
  return Math.min(MAX_REST_SECONDS, Math.max(MIN_REST_SECONDS, num))
}

function readStoredPrefs() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_PREFS)
    if (!raw) return { defaultDuration: 90, soundEnabled: true, autoStart: true }
    const parsed = JSON.parse(raw)
    return {
      defaultDuration: clampDuration(parsed?.defaultDuration ?? 90),
      soundEnabled: parsed?.soundEnabled !== false,
      autoStart: parsed?.autoStart !== false,
    }
  } catch {
    return { defaultDuration: 90, soundEnabled: true, autoStart: true }
  }
}

function persistPrefs(prefs) {
  try {
    localStorage.setItem(STORAGE_KEY_PREFS, JSON.stringify(prefs))
  } catch {
    // Ignorar errores de cuota o modo privado
  }
}

function triggerCompletionAlert(soundEnabled) {
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate([180, 90, 180])
    }
  } catch {
    // Vibración no soportada
  }

  if (!soundEnabled) return
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext
    if (!AudioCtx) return
    const ctx = new AudioCtx()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'sine'
    osc.frequency.value = 880
    gain.gain.value = 0.08
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start()
    osc.stop(ctx.currentTime + 0.18)
    osc.onended = () => {
      ctx.close().catch(() => {})
    }
  } catch {
    // Web Audio API no disponible o bloqueado por autoplay
  }
}

export function useRestTimer() {
  const initial = readStoredPrefs()
  const [defaultDuration, setDefaultDurationState] = useState(initial.defaultDuration)
  const [soundEnabled, setSoundEnabledState] = useState(initial.soundEnabled)
  const [autoStart, setAutoStartState] = useState(initial.autoStart)
  const [status, setStatus] = useState('idle') // 'idle' | 'running' | 'paused' | 'finished'
  const [totalSeconds, setTotalSeconds] = useState(initial.defaultDuration)
  const [remainingSeconds, setRemainingSeconds] = useState(initial.defaultDuration)

  const endTimeRef = useRef(null)
  const soundEnabledRef = useRef(soundEnabled)

  useEffect(() => {
    soundEnabledRef.current = soundEnabled
  }, [soundEnabled])

  useEffect(() => {
    persistPrefs({ defaultDuration, soundEnabled, autoStart })
  }, [defaultDuration, soundEnabled, autoStart])

  useEffect(() => {
    if (status !== 'running') return
    const tick = () => {
      if (!endTimeRef.current) return
      const nextRemaining = Math.max(0, Math.ceil((endTimeRef.current - Date.now()) / 1000))
      setRemainingSeconds(nextRemaining)
      if (nextRemaining === 0) {
        endTimeRef.current = null
        setStatus('finished')
        triggerCompletionAlert(soundEnabledRef.current)
      }
    }
    tick()
    const intervalId = setInterval(tick, 250)
    return () => clearInterval(intervalId)
  }, [status])

  const start = useCallback(
    (customSeconds) => {
      const duration = clampDuration(customSeconds ?? defaultDuration)
      setTotalSeconds(duration)
      setRemainingSeconds(duration)
      endTimeRef.current = Date.now() + duration * 1000
      setStatus('running')
    },
    [defaultDuration]
  )

  const pause = useCallback(() => {
    if (status !== 'running') return
    const nextRemaining = endTimeRef.current
      ? Math.max(0, Math.ceil((endTimeRef.current - Date.now()) / 1000))
      : remainingSeconds
    endTimeRef.current = null
    setRemainingSeconds(nextRemaining)
    if (nextRemaining === 0) {
      setStatus('finished')
      triggerCompletionAlert(soundEnabledRef.current)
      return
    }
    setStatus('paused')
  }, [status, remainingSeconds])

  const resume = useCallback(() => {
    if (status !== 'paused' || remainingSeconds <= 0) return
    endTimeRef.current = Date.now() + remainingSeconds * 1000
    setStatus('running')
  }, [status, remainingSeconds])

  const reset = useCallback(() => {
    endTimeRef.current = null
    setStatus('idle')
    setTotalSeconds(defaultDuration)
    setRemainingSeconds(defaultDuration)
  }, [defaultDuration])

  const addSeconds = useCallback((delta) => {
    if (status === 'running' && endTimeRef.current) {
      const currentRem = Math.max(0, Math.ceil((endTimeRef.current - Date.now()) / 1000))
      const nextRem = Math.min(MAX_REST_SECONDS, Math.max(0, currentRem + delta))
      endTimeRef.current = Date.now() + nextRem * 1000
      setRemainingSeconds(nextRem)
      setTotalSeconds((prev) => Math.max(prev, nextRem))
      if (nextRem === 0) {
        endTimeRef.current = null
        setStatus('finished')
        triggerCompletionAlert(soundEnabledRef.current)
      }
    } else if (status === 'paused') {
      const nextRem = Math.min(MAX_REST_SECONDS, Math.max(0, remainingSeconds + delta))
      setRemainingSeconds(nextRem)
      setTotalSeconds((prev) => Math.max(prev, nextRem))
      if (nextRem === 0) {
        setStatus('finished')
        triggerCompletionAlert(soundEnabledRef.current)
      }
    }
  }, [status, remainingSeconds])

  const setDefaultDuration = useCallback((seconds) => {
    const clamped = clampDuration(seconds)
    setDefaultDurationState(clamped)
    if (status === 'idle') {
      setTotalSeconds(clamped)
      setRemainingSeconds(clamped)
    }
  }, [status])

  const toggleSound = useCallback(() => setSoundEnabledState((prev) => !prev), [])
  const toggleAutoStart = useCallback(() => setAutoStartState((prev) => !prev), [])
  const dismissFinished = useCallback(() => reset(), [reset])

  return {
    status,
    remainingSeconds,
    totalSeconds,
    defaultDuration,
    soundEnabled,
    autoStart,
    start,
    pause,
    resume,
    reset,
    addSeconds,
    setDefaultDuration,
    toggleSound,
    toggleAutoStart,
    dismissFinished,
  }
}
