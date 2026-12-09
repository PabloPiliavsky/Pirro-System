// Anchored to REQ-ANT-004, REQ-ANT-009
const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/

export function validateMedicionPayload(payload) {
  if (!payload || !payload.id_persona) {
    return {
      ok: false,
      error: {
        code: 'INVALID_ANTROPOMETRIA_DATA',
        message: 'Debe indicar un alumno válido para registrar la medición.',
      },
    }
  }

  const peso = Number(payload.peso_kg)
  const altura = Number(payload.altura_cm)
  const fecha = String(payload.fecha_medicion || '').trim()

  if (!Number.isFinite(peso) || peso <= 0 || peso >= 500) {
    return {
      ok: false,
      error: {
        code: 'INVALID_ANTROPOMETRIA_DATA',
        message: 'El peso corporal (kg) debe ser un número mayor a 0 y menor a 500.',
      },
    }
  }

  if (!Number.isFinite(altura) || altura <= 0 || altura >= 300) {
    return {
      ok: false,
      error: {
        code: 'INVALID_ANTROPOMETRIA_DATA',
        message: 'La altura (cm) debe ser un número mayor a 0 y menor a 300.',
      },
    }
  }

  if (!ISO_DATE_RE.test(fecha)) {
    return {
      ok: false,
      error: {
        code: 'INVALID_ANTROPOMETRIA_DATA',
        message: 'La fecha de medición debe tener un formato válido (YYYY-MM-DD).',
      },
    }
  }

  return { ok: true }
}
