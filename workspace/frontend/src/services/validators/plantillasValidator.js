// Anchored to REQ-PLT-002

export function validatePlantillaPayload(payload) {
  if (!payload || typeof payload !== 'object') {
    return {
      ok: false,
      error: { code: 'INVALID_PLANTILLA_PAYLOAD', message: 'Los datos de la plantilla son inválidos.' },
    }
  }

  const nombre = typeof payload.nombre === 'string' ? payload.nombre.trim() : ''
  if (!nombre) {
    return {
      ok: false,
      error: { code: 'INVALID_PLANTILLA_PAYLOAD', message: 'El nombre de la plantilla es obligatorio.' },
    }
  }

  if (nombre.length > 120) {
    return {
      ok: false,
      error: {
        code: 'INVALID_PLANTILLA_PAYLOAD',
        message: 'El nombre de la plantilla no puede superar los 120 caracteres.',
      },
    }
  }

  if (!Array.isArray(payload.ejercicios) || payload.ejercicios.length === 0) {
    return {
      ok: false,
      error: {
        code: 'INVALID_PLANTILLA_PAYLOAD',
        message: 'La plantilla debe incluir al menos un ejercicio.',
      },
    }
  }

  for (const ej of payload.ejercicios) {
    const idEjercicio = Number(ej?.id_ejercicio)
    const series = Number(ej?.series_objetivo)
    const reps = typeof ej?.repeticiones_objetivo === 'string' ? ej.repeticiones_objetivo.trim() : ''

    if (!Number.isInteger(idEjercicio) || idEjercicio < 1) {
      return {
        ok: false,
        error: {
          code: 'INVALID_PLANTILLA_PAYLOAD',
          message: 'Cada ejercicio de la plantilla debe tener un ID válido.',
        },
      }
    }

    if (!Number.isInteger(series) || series < 1 || series > 32767) {
      return {
        ok: false,
        error: {
          code: 'INVALID_PLANTILLA_PAYLOAD',
          message: 'Cada ejercicio debe tener una cantidad entera válida de series (mínimo 1).',
        },
      }
    }

    if (reps.length > 40) {
      return {
        ok: false,
        error: {
          code: 'INVALID_PLANTILLA_PAYLOAD',
          message: 'Las repeticiones objetivo no pueden superar los 40 caracteres.',
        },
      }
    }
  }

  return { ok: true }
}
