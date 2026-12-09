// Anchored to REQ-ANT-001, REQ-ANT-003, REQ-ANT-004, REQ-ANT-009
// TODO: [MOCK-CLEANUP] Retirar consumo mediante getProvider() y conectar directamente a supabaseAdapter cuando se retire mockAdapter.
import { getProvider } from './dataProvider'

export async function fetchMedicionesAlumno(idPersona) {
  return getProvider().getMedicionesByAlumno(Number(idPersona))
}

export async function crearMedicionAntropometrica(payload) {
  return getProvider().registrarMedicionAntropometrica(payload)
}

export async function borrarMedicionAntropometrica(idMedicion) {
  return getProvider().eliminarMedicionAntropometrica(Number(idMedicion))
}
