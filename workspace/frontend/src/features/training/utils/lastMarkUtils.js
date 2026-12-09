// Anchored to REQ-TMR-005, REQ-TMR-006, REQ-TMR-007

function sortSessionsDesc(historial) {
  return [...(historial || [])].sort((a, b) => {
    const dateA = String(a?.fecha_realizacion || '')
    const dateB = String(b?.fecha_realizacion || '')
    if (dateA !== dateB) return dateB.localeCompare(dateA)
    return Number(b?.id || 0) - Number(a?.id || 0)
  })
}

function selectHighlightSerie(series) {
  return series.reduce((best, current) => {
    if (!best) return current
    const bestPeso = Number(best.peso_utilizado || 0)
    const currPeso = Number(current.peso_utilizado || 0)
    if (currPeso !== bestPeso) return currPeso > bestPeso ? current : best
    const bestReps = Number(best.repeticiones_realizadas || 0)
    const currReps = Number(current.repeticiones_realizadas || 0)
    return currReps >= bestReps ? current : best
  }, null)
}

export function extractLastMarksByEjercicio(historial = []) {
  const result = {}
  const ordered = sortSessionsDesc(historial)

  for (const sesion of ordered) {
    const series = Array.isArray(sesion?.series) ? sesion.series : []
    const groupedInSession = new Map()

    for (const s of series) {
      const ejId = Number(s?.id_ejercicio)
      if (!ejId || result[ejId]) continue
      if (!groupedInSession.has(ejId)) groupedInSession.set(ejId, [])
      groupedInSession.get(ejId).push(s)
    }

    for (const [ejId, ejSeries] of groupedInSession.entries()) {
      const highlight = selectHighlightSerie(ejSeries)
      if (!highlight) continue

      const seriesByNumero = {}
      for (const s of ejSeries) {
        const num = Number(s.numero_serie)
        if (num > 0) {
          seriesByNumero[num] = {
            numeroSerie: num,
            repeticionesRealizadas: Number(s.repeticiones_realizadas || 0),
            pesoUtilizado: Number(s.peso_utilizado || 0),
            fechaRealizacion: sesion.fecha_realizacion || null,
          }
        }
      }

      result[ejId] = {
        idEjercicio: ejId,
        repeticionesRealizadas: Number(highlight.repeticiones_realizadas || 0),
        pesoUtilizado: Number(highlight.peso_utilizado || 0),
        numeroSerie: Number(highlight.numero_serie || 1),
        fechaRealizacion: sesion.fecha_realizacion || null,
        seriesByNumero,
      }
    }
  }

  return result
}

export function getLastMarkForSerie(ejercicioLastMark, numeroSerie) {
  if (!ejercicioLastMark) return null
  const exact = ejercicioLastMark.seriesByNumero?.[Number(numeroSerie)]
  return exact || ejercicioLastMark
}

export function formatLastMarkLabel(mark) {
  if (!mark) return ''
  const reps = Number(mark.repeticionesRealizadas ?? 0)
  const peso = Number(mark.pesoUtilizado ?? 0)
  const pesoFormatted = Number.isInteger(peso) ? String(peso) : String(Number(peso.toFixed(2)))
  return `${reps}r × ${pesoFormatted}kg`
}

export function formatTimerSeconds(totalSeconds) {
  const safe = Math.max(0, Math.floor(Number(totalSeconds) || 0))
  const mins = Math.floor(safe / 60)
  const secs = safe % 60
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
}
