// Anchored to REQ-DSH-002, REQ-DSH-003, REQ-DSH-004

export const INACTIVITY_ALERT_DAYS = 7
const MS_PER_DAY = 24 * 60 * 60 * 1000

function toUtcDayMs(dateInput) {
  if (!dateInput) return null
  if (dateInput instanceof Date) {
    return Date.UTC(dateInput.getFullYear(), dateInput.getMonth(), dateInput.getDate())
  }
  const str = String(dateInput).slice(0, 10)
  const parts = str.split('-').map(Number)
  if (parts.length !== 3 || parts.some((n) => !Number.isFinite(n))) return null
  return Date.UTC(parts[0], parts[1] - 1, parts[2])
}

export function buildProfesorDashboardMetrics({
  alumnos = [],
  registros = [],
  referenceDate = new Date(),
}) {
  const todayMs = toUtcDayMs(referenceDate) ?? toUtcDayMs(new Date())
  const activos = (alumnos || []).filter((a) => Boolean(a.estado))

  // Mapa de última fecha de entrenamiento por id_alumno + conteo de sesiones últimos 7 días
  const lastDateMsByAlumno = new Map()
  const lastDateStrByAlumno = new Map()
  let sesionesSemanaCount = 0

  for (const reg of registros || []) {
    const regMs = toUtcDayMs(reg?.fecha_realizacion)
    if (regMs === null) continue
    const diffDays = Math.floor((todayMs - regMs) / MS_PER_DAY)
    if (diffDays < 0) continue
    if (diffDays <= 7) {
      sesionesSemanaCount += 1
    }

    const idAlumno = Number(reg?.id_alumno)
    if (!idAlumno) continue
    const prevMs = lastDateMsByAlumno.get(idAlumno)
    if (prevMs === undefined || regMs > prevMs) {
      lastDateMsByAlumno.set(idAlumno, regMs)
      lastDateStrByAlumno.set(idAlumno, String(reg.fecha_realizacion).slice(0, 10))
    }
  }

  const alertasAdherencia = []
  const alertasMedicas = []

  for (const al of activos) {
    const id = Number(al.id_persona)
    const nombreCompleto = al.nombre_completo || `${al.nombre || ''} ${al.apellido || ''}`.trim()
    const gimnasioNombre = al.gimnasio?.nombre || null
    const lastMs = lastDateMsByAlumno.get(id)

    if (lastMs === undefined) {
      alertasAdherencia.push({
        id_persona: id,
        nombre_completo: nombreCompleto,
        telefono: al.telefono || null,
        gimnasioNombre,
        diasSinEntrenar: null,
        ultimaFecha: null,
      })
    } else {
      const diasSinEntrenar = Math.max(0, Math.floor((todayMs - lastMs) / MS_PER_DAY))
      if (diasSinEntrenar > INACTIVITY_ALERT_DAYS) {
        alertasAdherencia.push({
          id_persona: id,
          nombre_completo: nombreCompleto,
          telefono: al.telefono || null,
          gimnasioNombre,
          diasSinEntrenar,
          ultimaFecha: lastDateStrByAlumno.get(id) || null,
        })
      }
    }

    const notaMedica = typeof al.salud_enfermedades === 'string' ? al.salud_enfermedades.trim() : ''
    if (notaMedica) {
      alertasMedicas.push({
        id_persona: id,
        nombre_completo: nombreCompleto,
        gimnasioNombre,
        salud_enfermedades: notaMedica,
      })
    }
  }

  // Ordenar alertas de adherencia: primero sin registros, luego mayor cantidad de días sin entrenar
  alertasAdherencia.sort((a, b) => {
    if (a.diasSinEntrenar === null && b.diasSinEntrenar !== null) return -1
    if (a.diasSinEntrenar !== null && b.diasSinEntrenar === null) return 1
    if (a.diasSinEntrenar !== b.diasSinEntrenar) {
      return (b.diasSinEntrenar ?? 0) - (a.diasSinEntrenar ?? 0)
    }
    return a.nombre_completo.localeCompare(b.nombre_completo)
  })

  return {
    kpis: {
      alumnosActivosCount: activos.length,
      totalAlumnosCount: (alumnos || []).length,
      sesionesSemanaCount,
      alertasAdherenciaCount: alertasAdherencia.length,
      alertasMedicasCount: alertasMedicas.length,
    },
    alertasAdherencia,
    alertasMedicas,
  }
}
