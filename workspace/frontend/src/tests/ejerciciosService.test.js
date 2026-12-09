// Anchored to REQ-EJE-001, REQ-EJE-002, REQ-EJE-003, REQ-EJE-004, REQ-EJE-005, REQ-GYM-009
import { describe, expect, test, beforeEach } from 'vitest'
import {
  fetchEjercicios,
  saveEjercicio,
  removeEjercicio,
  uploadEjercicioImage,
} from '@/services/ejerciciosService'
import { mockAdapter } from '@/services/adapters/mockAdapter'

describe('ejerciciosService (Mock Provider)', () => {
  beforeEach(async () => {
    localStorage.clear()
    await mockAdapter.resetMockDatabase()
  })

  test('fetchEjercicios retorna el catálogo completo con relaciones', async () => {
    const list = await fetchEjercicios()
    expect(list.length).toBeGreaterThan(0)
    expect(list[0]).toHaveProperty('nombre')
    expect(list[0]).toHaveProperty('grupo_muscular')
    expect(list[0]).toHaveProperty('requiere_equipamiento')
  })

  test('saveEjercicio valida campos obligatorios y equipamiento condicional', async () => {
    const invalidNoName = await saveEjercicio({ nombre: '', grupo_muscular: 'Espalda' })
    expect(invalidNoName.ok).toBe(false)
    expect(invalidNoName.error.code).toBe('INVALID_EJERCICIO_PAYLOAD')

    const invalidNoEq = await saveEjercicio({
      nombre: 'Jalón al pecho',
      grupo_muscular: 'Espalda',
      requiere_equipamiento: true,
      id_equipamiento_requerido: null,
    })
    expect(invalidNoEq.ok).toBe(false)
    expect(invalidNoEq.error.code).toBe('INVALID_EJERCICIO_PAYLOAD')

    const validPayload = {
      nombre: 'Jalón en polea alta',
      grupo_muscular: 'Espalda',
      requiere_equipamiento: true,
      id_equipamiento_requerido: 3,
      indicaciones: 'Traccionar hasta la barbilla',
      url_video: 'https://youtube.com/watch?v=jalon',
      estado: true,
    }

    const res = await saveEjercicio(validPayload)
    expect(res.ok).toBe(true)
    expect(res.data.id).toBeDefined()
    expect(res.data.nombre).toBe('Jalón en polea alta')

    const list = await fetchEjercicios()
    const created = list.find((e) => e.id === res.data.id)
    expect(created).toBeDefined()
    expect(created.equipamiento_requerido).toBeDefined()
  })

  test('removeEjercicio realiza baja lógica', async () => {
    const listBefore = await fetchEjercicios()
    const target = listBefore[0]

    const res = await removeEjercicio(target.id)
    expect(res.ok).toBe(true)

    const listAfter = await fetchEjercicios()
    const found = listAfter.find((e) => e.id === target.id)
    expect(found.estado).toBe(false)
  })

  test('REQ-IMG-002 & REQ-IMG-003: valida archivos/URLs y persiste url_imagen en Mock', async () => {
    const badMime = new File(['abc'], 'malo.txt', { type: 'text/plain' })
    const resMime = await uploadEjercicioImage(badMime)
    expect(resMime.ok).toBe(false)
    expect(resMime.error.code).toBe('INVALID_IMAGE_TYPE')

    const badUrl = await saveEjercicio({
      nombre: 'Press XSS',
      grupo_muscular: 'Pectorales',
      requiere_equipamiento: false,
      url_imagen: 'javascript:alert(1)',
    })
    expect(badUrl.ok).toBe(false)
    expect(badUrl.error.code).toBe('INVALID_IMAGE_URL')

    const validFile = new File([new Uint8Array([137, 80, 78, 71])], 'press.png', {
      type: 'image/png',
    })
    const uploadRes = await uploadEjercicioImage(validFile)
    expect(uploadRes.ok).toBe(true)
    expect(uploadRes.url).toMatch(/^data:image\/png;base64,/)

    const saveRes = await saveEjercicio({
      nombre: 'Press con imagen',
      grupo_muscular: 'Pectorales',
      requiere_equipamiento: false,
      url_imagen: uploadRes.url,
    })
    expect(saveRes.ok).toBe(true)
    expect(saveRes.data.url_imagen).toBe(uploadRes.url)

    const list = await fetchEjercicios()
    const persisted = list.find((e) => e.id === saveRes.data.id)
    expect(persisted.url_imagen).toBe(uploadRes.url)
  })
})
