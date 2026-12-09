// Anchored to REQ-ANT-003, REQ-ANT-004, REQ-ANT-007, REQ-ANT-009
import { useState, useEffect, useMemo, useCallback, useRef } from 'react'
import {
  fetchMedicionesAlumno,
  crearMedicionAntropometrica,
  borrarMedicionAntropometrica,
} from '@/services/antropometriaService'
import { enrichMedicionesWithMetrics } from '../utils/antropometriaUtils'

export function useAntropometria(idPersona, onChanged) {
  const [mediciones, setMediciones] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [errorMsg, setErrorMsg] = useState(null)
  const requestIdRef = useRef(0)

  const reload = useCallback(async () => {
    const requestId = ++requestIdRef.current
    if (!idPersona) {
      setMediciones([])
      setLoading(false)
      return
    }
    setLoading(true)
    try {
      const data = await fetchMedicionesAlumno(idPersona)
      if (requestId !== requestIdRef.current) return
      setMediciones(data || [])
    } catch {
      if (requestId !== requestIdRef.current) return
      setMediciones([])
    } finally {
      if (requestId === requestIdRef.current) {
        setLoading(false)
      }
    }
  }, [idPersona])

  useEffect(() => {
    reload()
    return () => {
      requestIdRef.current += 1
    }
  }, [reload])

  async function registrarMedicion(payload) {
    setSaving(true)
    setErrorMsg(null)
    try {
      const res = await crearMedicionAntropometrica({ ...payload, id_persona: Number(idPersona) })
      if (!res.ok) {
        setErrorMsg(res.error?.message || 'No se pudo registrar la medición.')
        return res
      }
      await reload()
      if (onChanged) onChanged()
      return res
    } finally {
      setSaving(false)
    }
  }

  async function eliminarMedicion(idMedicion) {
    setErrorMsg(null)
    const res = await borrarMedicionAntropometrica(idMedicion)
    if (!res.ok) {
      setErrorMsg(res.error?.message || 'No se pudo eliminar la medición.')
      return res
    }
    await reload()
    if (onChanged) onChanged()
    return res
  }

  const { ascendente, descendente } = useMemo(
    () => enrichMedicionesWithMetrics(mediciones),
    [mediciones]
  )

  return {
    medicionesAsc: ascendente,
    medicionesDesc: descendente,
    loading,
    saving,
    errorMsg,
    registrarMedicion,
    eliminarMedicion,
    reload,
  }
}
