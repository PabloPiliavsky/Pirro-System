// Anchored to REQ-EJE-003, REQ-EJE-004, REQ-IMG-002

export const ALLOWED_IMAGE_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']
export const MAX_EXERCISE_IMAGE_BYTES = 5 * 1024 * 1024 // 5 MB

const SAFE_DATA_IMAGE_RE = /^data:image\/(jpeg|jpg|png|webp|gif);base64,[A-Za-z0-9+/=]+$/i

export function isValidEjercicioImageUrl(url) {
  if (url === null || url === undefined || url === '') return true
  if (typeof url !== 'string') return false
  const trimmed = url.trim()
  if (!trimmed) return true
  if (SAFE_DATA_IMAGE_RE.test(trimmed)) return true
  try {
    const parsed = new URL(trimmed)
    return parsed.protocol === 'https:' || parsed.protocol === 'http:'
  } catch {
    return false
  }
}

export function validateEjercicioImageFile(file) {
  if (!file || typeof file !== 'object') {
    return {
      ok: false,
      error: { code: 'INVALID_IMAGE_FILE', message: 'Debés seleccionar un archivo de imagen válido.' },
    }
  }

  if (!ALLOWED_IMAGE_MIME_TYPES.includes(file.type)) {
    return {
      ok: false,
      error: {
        code: 'INVALID_IMAGE_TYPE',
        message: 'Formato no soportado. Usá JPG, PNG, WEBP o GIF.',
      },
    }
  }

  if (typeof file.size === 'number' && file.size > MAX_EXERCISE_IMAGE_BYTES) {
    return {
      ok: false,
      error: {
        code: 'IMAGE_TOO_LARGE',
        message: 'La imagen supera el tamaño máximo permitido de 5 MB.',
      },
    }
  }

  return { ok: true }
}

export function validateEjercicioPayload(payload) {
  if (!payload || typeof payload !== 'object') {
    return {
      ok: false,
      error: { code: 'INVALID_EJERCICIO_PAYLOAD', message: 'Los datos del ejercicio son inválidos.' },
    }
  }

  const nombre = typeof payload.nombre === 'string' ? payload.nombre.trim() : ''
  if (!nombre) {
    return {
      ok: false,
      error: { code: 'INVALID_EJERCICIO_PAYLOAD', message: 'El nombre del ejercicio es obligatorio.' },
    }
  }

  const grupo = typeof payload.grupo_muscular === 'string' ? payload.grupo_muscular.trim() : ''
  if (!grupo) {
    return {
      ok: false,
      error: { code: 'INVALID_EJERCICIO_PAYLOAD', message: 'El grupo muscular es obligatorio.' },
    }
  }

  if (payload.requiere_equipamiento && !payload.id_equipamiento_requerido) {
    return {
      ok: false,
      error: {
        code: 'INVALID_EJERCICIO_PAYLOAD',
        message: 'Debés seleccionar el equipamiento o máquina requerida.',
      },
    }
  }

  if (!isValidEjercicioImageUrl(payload.url_imagen)) {
    return {
      ok: false,
      error: {
        code: 'INVALID_IMAGE_URL',
        message: 'La URL de la imagen debe ser un enlace http(s) válido o una imagen subida.',
      },
    }
  }

  return { ok: true }
}
