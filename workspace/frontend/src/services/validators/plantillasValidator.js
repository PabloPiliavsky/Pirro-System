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
    if (!Number(ej?.id_ejercicio) || Number(ej?.series_objetivo) < 1) {
      return {
        ok: false,
        error: {
          code: 'INVALID_PLANTILLA_PAYLOAD',
          message: 'Cada ejercicio de la plantilla debe tener ID y al menos 1 serie objetivo.',
        },
      }
    }
  }

  return { ok: true }
}
