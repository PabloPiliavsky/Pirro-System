// =============================================================================
// PIRRO-SYSTEM — SUITE DE INTEGRACIÓN Y PARIDAD CONTRA SUPABASE REAL / DOCKER
// Anchored to REQ-FND-004, REQ-FND-007, REQ-FND-008, REQ-FND-011, REQ-FND-016
// Se omite automáticamente cuando se trabaja sin Docker (!process.env.RUN_SUPABASE_TESTS)
// y se ejecuta en vivo al correr: npm run test:supabase
// =============================================================================
import { describe, expect, test, beforeEach, afterAll } from 'vitest'
import { supabaseAdapter } from '@/services/adapters/supabaseAdapter'
import { supabaseAuthAdapter } from '@/services/adapters/supabaseAuthAdapter'
import { mockAdapter } from '@/services/adapters/mockAdapter'

const runSupabaseIntegration = Boolean(process.env.RUN_SUPABASE_TESTS)

describe.skipIf(!runSupabaseIntegration)(
  'Integración Real Supabase PostgreSQL, RLS y RPC guardar_entrenamiento_batch',
  () => {
    beforeEach(async () => {
      const loginRes = await supabaseAuthAdapter.login({
        identifier: 'leandro@pirrosystem.com',
        password: 'password123',
      })
      expect(loginRes.ok).toBe(true)
    })

    afterAll(async () => {
      await supabaseAuthAdapter.logout()
    })
    test('REQ-FND-004 & REQ-FND-011: Paridad estructural entre supabaseAdapter y mockAdapter en getAlumnos()', async () => {
      const [supabaseAlumnos, mockAlumnos] = await Promise.all([
        supabaseAdapter.getAlumnos(),
        mockAdapter.getAlumnos(),
      ])

      expect(supabaseAlumnos.length).toBeGreaterThanOrEqual(mockAlumnos.length)
      expect(Object.keys(supabaseAlumnos[0]).sort()).toEqual(
        Object.keys(mockAlumnos[0]).sort()
      )
    })

    test('REQ-FND-008: La función RPC guardar_entrenamiento_batch inserta en bloque y garantiza idempotencia', async () => {
      const uniqueSubmissionId = crypto.randomUUID()
      const payload = {
        clientSubmissionId: uniqueSubmissionId,
        idAlumno: 2,
        idRutina: 1,
        fechaRealizacion: '2026-10-08',
        series: [
          {
            idEjercicio: 1,
            numeroSerie: 1,
            repeticionesObjetivo: '8-10',
            repeticionesRealizadas: 10,
            pesoUtilizado: 32.5,
            comentarioAlumno: 'Test integración Supabase RPC',
          },
        ],
      }

      const firstResponse = await supabaseAdapter.guardarEntrenamientoBatch(payload)
      expect(firstResponse.ok).toBe(true)
      expect(firstResponse.idempotent).toBe(false)
      expect(firstResponse.idRegistro).toBeDefined()

      const secondResponse = await supabaseAdapter.guardarEntrenamientoBatch(payload)
      expect(secondResponse.ok).toBe(true)
      expect(secondResponse.idempotent).toBe(true)
      expect(secondResponse.idRegistro).toBe(firstResponse.idRegistro)
    })

    test('REQ-DSH-001: getDashboardProfesor() mantiene paridad estructural con mockAdapter', async () => {
      const [supaData, mockData] = await Promise.all([
        supabaseAdapter.getDashboardProfesor(),
        mockAdapter.getDashboardProfesor(),
      ])
      expect(Array.isArray(supaData.alumnos)).toBe(true)
      expect(Array.isArray(supaData.registros)).toBe(true)
      expect(supaData.alumnos.length).toBeGreaterThan(0)
      expect(Object.keys(supaData.alumnos[0]).sort()).toEqual(
        Object.keys(mockData.alumnos[0]).sort()
      )
      if (supaData.registros.length > 0 && mockData.registros.length > 0) {
        expect(Object.keys(supaData.registros[0]).sort()).toEqual(
          Object.keys(mockData.registros[0]).sort()
        )
      }
    })
  }
)
