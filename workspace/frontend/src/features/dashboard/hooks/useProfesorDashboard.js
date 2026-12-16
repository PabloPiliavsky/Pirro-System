// Anchored to REQ-DSH-001, REQ-DSH-002, REQ-DSH-005
import { useState, useEffect, useMemo, useRef, useCallback } from 'react'
import { fetchDashboardProfesor } from '@/services/dashboardService'
import { buildProfesorDashboardMetrics } from '../utils/dashboardMetrics'

function getLocalDayKey(date = new Date()) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function useProfesorDashboard() {
  const [raw, setRaw] = useState({ alumnos: [], registros: [] })
  const [hasLoaded, setHasLoaded] = useState(false)
  const [dayKey, setDayKey] = useState(() => getLocalDayKey())
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const reqSeqRef = useRef(0)

  const reload = useCallback(async () => {
    const seq = ++reqSeqRef.current
    setLoading(true)
    setError(null)
    setDayKey(getLocalDayKey())
    try {
      const data = await fetchDashboardProfesor()
      if (seq !== reqSeqRef.current) return
      setRaw({
        alumnos: data?.alumnos || [],
        registros: data?.registros || [],
      })
      setHasLoaded(true)
    } catch (err) {
      if (seq !== reqSeqRef.current) return
      setError(err?.message || 'No se pudieron cargar las métricas del tablero.')
    } finally {
      if (seq === reqSeqRef.current) setLoading(false)
    }
  }, [])

  useEffect(() => {
    reload()
    return () => {
      reqSeqRef.current += 1
    }
  }, [reload])

  useEffect(() => {
    const syncDayKey = () => {
      const nextKey = getLocalDayKey()
      setDayKey((prev) => (prev === nextKey ? prev : nextKey))
    }
    window.addEventListener('focus', syncDayKey)
    document.addEventListener('visibilitychange', syncDayKey)
    return () => {
      window.removeEventListener('focus', syncDayKey)
      document.removeEventListener('visibilitychange', syncDayKey)
    }
  }, [])

  const metrics = useMemo(
    () => buildProfesorDashboardMetrics({ ...raw, referenceDate: new Date() }),
    [raw, dayKey]
  )

  return {
    ...metrics,
    hasLoaded,
    loading,
    error,
    reload,
  }
}
