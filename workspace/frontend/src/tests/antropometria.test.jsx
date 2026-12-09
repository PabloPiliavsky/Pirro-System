// Anchored to REQ-ANT-001, REQ-ANT-003, REQ-ANT-004, REQ-ANT-005, REQ-ANT-006, REQ-ANT-007
import { describe, expect, test, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import React from 'react'
import { mockAdapter } from '@/services/adapters/mockAdapter'
import {
  fetchMedicionesAlumno,
  crearMedicionAntropometrica,
  borrarMedicionAntropometrica,
} from '@/services/antropometriaService'
import {
  calculateImc,
  enrichMedicionesWithMetrics,
} from '@/features/antropometria/utils/antropometriaUtils'
import { AntropometriaPanel } from '@/features/antropometria/components/AntropometriaPanel'

describe('Historial y Evolución Antropométrica (Unit, Sync & UI)', () => {
  beforeEach(async () => {
    localStorage.clear()
    await mockAdapter.resetMockDatabase()
  })

  test('REQ-ANT-005: calcula IMC redondeado a 1 decimal y variación de peso cronológica', () => {
    expect(calculateImc(79.5, 178)).toBe(25.1)
    const { ascendente, descendente } = enrichMedicionesWithMetrics([
      { id: 2, fecha_medicion: '2026-10-06', peso_kg: 79.5, altura_cm: 178 },
      { id: 1, fecha_medicion: '2026-03-10', peso_kg: 82.0, altura_cm: 178 },
    ])
    expect(ascendente[0].variacion_peso_kg).toBeNull()
    expect(ascendente[1].variacion_peso_kg).toBe(-2.5)
    expect(descendente[0].peso_kg).toBe(79.5)
  })

  test('REQ-ANT-003, REQ-ANT-004: sincroniza perfil_alumno al registrar/eliminar y valida entradas inválidas', async () => {
    const invalidRes = await crearMedicionAntropometrica({
      id_persona: 2,
      fecha_medicion: '2026-11-20',
      peso_kg: -5,
      altura_cm: 178,
    })
    expect(invalidRes.ok).toBe(false)
    expect(invalidRes.error.code).toBe('INVALID_ANTROPOMETRIA_DATA')

    const created = await crearMedicionAntropometrica({
      id_persona: 2,
      fecha_medicion: '2026-11-20',
      peso_kg: 78.2,
      altura_cm: 179,
      notas: 'Control noviembre',
    })
    expect(created.ok).toBe(true)

    const alumnoSync = await mockAdapter.getAlumnoById(2)
    expect(alumnoSync.peso_kg).toBe(78.2)
    expect(alumnoSync.altura_cm).toBe(179)

    await borrarMedicionAntropometrica(created.data.id)
    const alumnoRevert = await mockAdapter.getAlumnoById(2)
    expect(alumnoRevert.peso_kg).toBe(79.5)

    const list = await fetchMedicionesAlumno(2)
    expect(list.length).toBe(3)
  })

  test('REQ-ANT-006, REQ-ANT-007: oculta IMC y formulario cuando showImc=false y canManage=false (Vista Alumno)', async () => {
    render(<AntropometriaPanel idPersona={2} showImc={false} canManage={false} />)

    await waitFor(() => {
      expect(screen.getByTestId('antropometria-chart')).toBeInTheDocument()
    })

    expect(screen.getByTestId('antropometria-chart')).toHaveAttribute('data-show-imc', 'false')
    expect(screen.getByText(/Historial de Peso Corporal/i)).toBeInTheDocument()
    expect(screen.queryByText(/Registrar Nueva Medición/i)).not.toBeInTheDocument()
    expect(screen.queryByRole('columnheader', { name: /^IMC$/i })).not.toBeInTheDocument()
  })

  test('REQ-ANT-007: permite al profesor registrar una nueva medición y actualiza la tabla', async () => {
    render(
      <AntropometriaPanel
        idPersona={2}
        defaultAlturaCm={178}
        defaultPesoKg={79.5}
        showImc={true}
        canManage={true}
      />
    )

    await waitFor(() => {
      expect(screen.getByText(/Registrar Nueva Medición/i)).toBeInTheDocument()
    })

    const pesoInput = screen.getByLabelText(/Peso \(kg\)/i)
    await userEvent.clear(pesoInput)
    await userEvent.type(pesoInput, '77.8')

    const notasInput = screen.getByLabelText(/Notas/i)
    await userEvent.type(notasInput, 'Pesaje de control')

    await userEvent.click(screen.getByRole('button', { name: /Guardar Medición/i }))

    await waitFor(() => {
      expect(screen.getByText(/77\.8 kg/i)).toBeInTheDocument()
      expect(screen.getByText(/Pesaje de control/i)).toBeInTheDocument()
    })
  })
})
