// Anchored to REQ-DSH-001
// TODO: [MOCK-CLEANUP] Retirar consumo mediante getProvider() y conectar directamente a supabaseAdapter cuando se retire mockAdapter.
import { getProvider } from './dataProvider'

export async function fetchDashboardProfesor() {
  return getProvider().getDashboardProfesor()
}
