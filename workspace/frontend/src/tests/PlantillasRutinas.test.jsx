// Anchored to REQ-PLT-002, REQ-PLT-003, REQ-PLT-004, REQ-PLT-005, REQ-PLT-006
import { describe, expect, test, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import {
  fetchPlantillasRutina,
  savePlantillaRutina,
  removePlantillaRutina,
} from '@/services/plantillasService'
import { mockAdapter } from '@/services/adapters/mockAdapter'
import { ConstructorRutinasPage } from '@/features/rutinas/components/ConstructorRutinasPage'

describe('Feature 011 — Plantillas de Rutinas Favoritas (Service & UI Mock)', () => {
  beforeEach(async () => {
    localStorage.clear()
    await mockAdapter.resetMockDatabase()
  })

  test('REQ-PLT-002 & REQ-PLT-006: valida, crea, lista y elimina plantillas en Mock', async () => {
    const invalid = await savePlantillaRutina({ nombre: '', ejercicios: [] })
    expect(invalid.ok).toBe(false)
    expect(invalid.error.code).toBe('INVALID_PLANTILLA_PAYLOAD')

    const initial = await fetchPlantillasRutina()
    expect(initial.length).toBeGreaterThanOrEqual(2)

    const createRes = await savePlantillaRutina({
      nombre: 'Full Body Express',
      descripcion: 'Sesión rápida de 3 ejercicios',
      es_favorita: true,
      ejercicios: [
        { id_ejercicio: 1, series_objetivo: 3, repeticiones_objetivo: '10', notas_profesor: 'Ritmo controlado' },
      ],
    })
    expect(createRes.ok).toBe(true)
    expect(createRes.data.id).toBeDefined()

    const afterCreate = await fetchPlantillasRutina()
    expect(afterCreate.some((p) => p.id === createRes.data.id)).toBe(true)

    const delRes = await removePlantillaRutina(createRes.data.id)
    expect(delRes.ok).toBe(true)

    const afterDelete = await fetchPlantillasRutina()
    expect(afterDelete.some((p) => p.id === createRes.data.id)).toBe(false)
  })

  test('REQ-PLT-003, REQ-PLT-004, REQ-PLT-005: aplica una plantilla en 1 clic y guarda el día como plantilla en ConstructorRutinasPage', async () => {
    render(<ConstructorRutinasPage />)

    // Seleccionar primer alumno (Martín Gómez)
    const selectBtn = await screen.findByRole('button', { name: /Seleccionar Alumno/i })
    fireEvent.click(selectBtn)
    const martinOption = await screen.findByRole('button', { name: /Martín Gómez/i })
    fireEvent.click(martinOption)

    // Abrir modal de Plantillas
    const plantillasBtn = await screen.findByRole('button', { name: /Plantillas/i })
    fireEvent.click(plantillasBtn)

    // Debe listar las plantillas semilla y permitir aplicar en 1 clic
    expect(await screen.findByText(/Torso Fuerza Base/i)).toBeInTheDocument()
    const applyBtns = screen.getAllByRole('button', { name: /Aplicar al Día 1/i })
    fireEvent.click(applyBtns[0])

    expect(
      await screen.findByText(/Plantilla cargada en Día 1/i)
    ).toBeInTheDocument()

    // Abrir modal Guardar Plantilla y guardar
    fireEvent.click(screen.getByRole('button', { name: /Guardar Plantilla/i }))
    const nameInput = await screen.findByLabelText(/Nombre de la plantilla/i)
    fireEvent.change(nameInput, { target: { value: 'Mi Plantilla Test' } })
    fireEvent.click(screen.getByRole('button', { name: /Guardar \(/i }))

    expect(
      await screen.findByText(/Plantilla "Mi Plantilla Test" guardada/i)
    ).toBeInTheDocument()
  })
})
