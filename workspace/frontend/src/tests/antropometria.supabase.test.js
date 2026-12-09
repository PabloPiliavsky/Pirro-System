// Anchored to REQ-ANT-001, REQ-ANT-002, REQ-ANT-003, REQ-ANT-009
import { describe, expect, test, afterAll } from 'vitest'
import { supabaseAdapter } from '@/services/adapters/supabaseAdapter'
import { supabaseAuthAdapter } from '@/services/adapters/supabaseAuthAdapter'

const isSupabaseEnabled = process.env.RUN_SUPABASE_TESTS === 'true'
const runIfSupabase = isSupabaseEnabled ? describe : describe.skip

runIfSupabase('supabaseAdapter - Historial Antropométrico, RLS y Trigger Sync (Docker Supabase)', () => {
  afterAll(async () => {
    await supabaseAuthAdapter.logout()
  })

  test('REQ-ANT-001, REQ-ANT-003: profesor registra medición, trigger sincroniza perfil_alumno y luego elimina limpiando', async () => {
    await supabaseAuthAdapter.login({
      identifier: 'leandro@pirrosystem.com',
      password: 'password123',
    })

    const initialList = await supabaseAdapter.getMedicionesByAlumno(2)
    expect(Array.isArray(initialList)).toBe(true)
    expect(initialList.length).toBeGreaterThan(0)

    const createRes = await supabaseAdapter.registrarMedicionAntropometrica({
      id_persona: 2,
      fecha_medicion: '2099-12-31',
      peso_kg: 77.4,
      altura_cm: 178,
      notas: 'Test Docker Sync Trigger',
    })
    expect(createRes.ok).toBe(true)
    expect(createRes.data.id).toBeDefined()

    try {
      const alumnoActualizado = await supabaseAdapter.getAlumnoById(2)
      expect(Number(alumnoActualizado.peso_kg)).toBe(77.4)
    } finally {
      const delRes = await supabaseAdapter.eliminarMedicionAntropometrica(createRes.data.id)
      expect(delRes.ok).toBe(true)
    }
  })

  test('REQ-ANT-002: alumno puede leer sus propias mediciones pero RLS bloquea su escritura', async () => {
    await supabaseAuthAdapter.login({
      identifier: 'martin.gomez@alumno.com',
      password: 'password123',
    })

    const misMediciones = await supabaseAdapter.getMedicionesByAlumno(2)
    expect(Array.isArray(misMediciones)).toBe(true)
    expect(misMediciones.length).toBeGreaterThan(0)

    const forbiddenWrite = await supabaseAdapter.registrarMedicionAntropometrica({
      id_persona: 2,
      fecha_medicion: '2099-12-31',
      peso_kg: 80,
      altura_cm: 178,
    })
    expect(forbiddenWrite.ok).toBe(false)
  })
})
