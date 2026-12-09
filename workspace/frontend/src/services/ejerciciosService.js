// Anchored to REQ-EJE-001, REQ-EJE-002, REQ-EJE-005, REQ-GYM-007, REQ-IMG-003
// TODO: [MOCK-CLEANUP] Retirar consumo mediante getProvider() y conectar directamente a supabaseAdapter cuando se retire mockAdapter.
import { getProvider } from './dataProvider'

export async function fetchEjercicios() {
  return getProvider().getEjercicios()
}

export async function saveEjercicio(payload) {
  return getProvider().guardarEjercicio(payload)
}

export async function removeEjercicio(id) {
  return getProvider().eliminarEjercicio(id)
}

export async function uploadEjercicioImage(file) {
  return getProvider().subirImagenEjercicio(file)
}
