// Anchored to REQ-PLT-002, REQ-PLT-003, REQ-PLT-004, REQ-PLT-006
// TODO: [MOCK-CLEANUP] Retirar consumo mediante getProvider() y conectar directamente a supabaseAdapter cuando se retire mockAdapter.
import { getProvider } from './dataProvider'

export async function fetchPlantillasRutina() {
  return getProvider().getPlantillasRutina()
}

export async function savePlantillaRutina(payload) {
  return getProvider().guardarPlantillaRutina(payload)
}

export async function removePlantillaRutina(idPlantilla) {
  return getProvider().eliminarPlantillaRutina(idPlantilla)
}
