// Anchored to REQ-DSH-001, REQ-DSH-002, REQ-DSH-005
import { useState, useEffect, useMemo, useRef, useCallback } from 'react'
import { fetchDashboardProfesor } from '@/services/dashboardService'
import { buildProfesorDashboardMetrics } from '../utils/dashboardMetrics'

export function useProfesorDashboard() {
  const [raw, setRaw] = useState({ alumnos: [], registros: [] })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const reqSeqRef = useRef(0)

  const reload = useCallback(async () => {
    const seq = ++reqSeqRef.current
    setLoading(true)
    setError(null)
    try {
      const data = await fetchDashboardProfesor()
      if (seq !== reqSeqRef.current) return
      setRaw({
        alumnos: data?.alumnos || [],
        registros: data?.registros || [],
      })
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

  const metrics = useMemo(() => buildProfesorDashboardMetrics(raw), [raw])

  return {
    ...metrics,
    loading,
    error,
    reload,
  }
}
