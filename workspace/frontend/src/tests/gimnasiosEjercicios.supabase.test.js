import { describe, expect, test, beforeEach, afterAll } from 'vitest'
import { supabaseAdapter } from '@/services/adapters/supabaseAdapter'
import { supabaseAuthAdapter } from '@/services/adapters/supabaseAuthAdapter'
import { getSupabaseClient } from '@/services/supabaseClient'

const isSupabaseEnabled = process.env.RUN_SUPABASE_TESTS === 'true'
const runIfSupabase = isSupabaseEnabled ? describe : describe.skip

runIfSupabase('supabaseAdapter - Gimnasios y Ejercicios (Docker Supabase)', () => {
  beforeEach(async () => {
    await supabaseAuthAdapter.login({
      identifier: 'leandro@pirrosystem.com',
      password: 'password123',
    })
  })

  afterAll(async () => {
    await supabaseAuthAdapter.logout()
  })
  test('REQ-GYM-001: getGimnasios y getEquipamientoMaestro retornan datos relacionales reales', async () => {
    const [gyms, equipamiento] = await Promise.all([
      supabaseAdapter.getGimnasios(),
      supabaseAdapter.getEquipamientoMaestro(),
    ])

    expect(Array.isArray(gyms)).toBe(true)
    expect(gyms.length).toBeGreaterThan(0)
    expect(gyms[0]).toHaveProperty('id')
    expect(gyms[0]).toHaveProperty('nombre')
    expect(gyms[0]).toHaveProperty('equipamiento_disponible')

    expect(Array.isArray(equipamiento)).toBe(true)
    expect(equipamiento.length).toBeGreaterThan(0)
  })

  test('REQ-GYM-002, REQ-GYM-005: guardarGimnasio y eliminarGimnasio operan en Postgres', async () => {
    const payload = {
      nombre: 'Sede Supabase Live Test',
      direccion: 'Calle Falsa 123',
      horario_apertura: '06:00',
      horario_cierre: '22:00',
      estado: true,
      equipamientoIds: [1, 2],
    }

    const res = await supabaseAdapter.guardarGimnasio(payload)
    expect(res.ok).toBe(true)
    expect(res.data.id).toBeDefined()

    const gyms = await supabaseAdapter.getGimnasios()
    const created = gyms.find((g) => g.id === res.data.id)
    expect(created).toBeDefined()
    expect(created.equipamiento_disponible.length).toBe(2)

    const delRes = await supabaseAdapter.eliminarGimnasio(res.data.id)
    expect(delRes.ok).toBe(true)

    const gymsAfter = await supabaseAdapter.getGimnasios()
    const deleted = gymsAfter.find((g) => g.id === res.data.id)
    expect(deleted.estado).toBe(false)

    // Cleanup para evitar sedes duplicadas en la base de datos de pruebas
    const sb = getSupabaseClient()
    await sb.from('gimnasio_equipamiento').delete().eq('id_gimnasio', res.data.id)
    await sb.from('gimnasios').delete().eq('id', res.data.id)
  })

  test('REQ-EJE-001, REQ-EJE-002, REQ-EJE-005: getEjercicios, guardarEjercicio y eliminarEjercicio operan en Postgres', async () => {
    const ejercicios = await supabaseAdapter.getEjercicios()
    expect(Array.isArray(ejercicios)).toBe(true)
    expect(ejercicios.length).toBeGreaterThan(0)

    const payload = {
      nombre: 'Remo Gironda Supabase Test',
      grupo_muscular: 'Espalda',
      requiere_equipamiento: true,
      id_equipamiento_requerido: 3,
      indicaciones: 'Codos pegados al torso',
      url_video: 'https://youtube.com',
      estado: true,
    }

    const saveRes = await supabaseAdapter.guardarEjercicio(payload)
    expect(saveRes.ok).toBe(true)
    expect(saveRes.data.id).toBeDefined()

    const ejsAfter = await supabaseAdapter.getEjercicios()
    const created = ejsAfter.find((e) => e.id === saveRes.data.id)
    expect(created).toBeDefined()
    expect(created.equipamiento_requerido).toBeDefined()

    const delRes = await supabaseAdapter.eliminarEjercicio(saveRes.data.id)
    expect(delRes.ok).toBe(true)

    const ejsFinal = await supabaseAdapter.getEjercicios()
    const deleted = ejsFinal.find((e) => e.id === saveRes.data.id)
    expect(deleted.estado).toBe(false)
  })

  test('REQ-IMG-001, REQ-IMG-003: profesor sube imagen a Storage y alumno no puede subir por RLS', async () => {
    // 1x1 PNG mínimo válido
    const pngBytes = new Uint8Array([
      137, 80, 78, 71, 13, 10, 26, 10, 0, 0, 0, 13, 73, 72, 68, 82,
      0, 0, 0, 1, 0, 0, 0, 1, 8, 6, 0, 0, 0, 31, 21, 196, 137,
      0, 0, 0, 10, 73, 68, 65, 84, 120, 156, 99, 0, 1, 0, 0, 5, 0, 1,
      13, 10, 45, 180, 0, 0, 0, 0, 73, 69, 78, 68, 174, 66, 96, 130,
    ])
    const file = new File([pngBytes], 'demo-tecnica.png', { type: 'image/png' })

    const uploadRes = await supabaseAdapter.subirImagenEjercicio(file)
    expect(uploadRes.error).toBeUndefined()
    expect(uploadRes.ok).toBe(true)
    expect(uploadRes.url).toContain('/storage/v1/object/public/ejercicios-imagenes/')

    const saveRes = await supabaseAdapter.guardarEjercicio({
      nombre: 'Press con Foto Supabase',
      grupo_muscular: 'Pectorales',
      requiere_equipamiento: false,
      url_imagen: uploadRes.url,
      estado: true,
    })
    expect(saveRes.ok).toBe(true)

    const ejs = await supabaseAdapter.getEjercicios()
    const created = ejs.find((e) => e.id === saveRes.data.id)
    expect(created.url_imagen).toBe(uploadRes.url)

    // Cleanup ejercicio y objeto Storage como profesor
    const sb = getSupabaseClient()
    await sb.from('ejercicios').delete().eq('id', saveRes.data.id)
    await sb.storage.from('ejercicios-imagenes').remove([uploadRes.path])

    // Verificar que un alumno NO puede subir imágenes por RLS de Storage
    const alumnoLogin = await supabaseAuthAdapter.login({
      identifier: 'martin.gomez@alumno.com',
      password: 'password123',
    })
    expect(alumnoLogin.ok).toBe(true)
    const deniedRes = await supabaseAdapter.subirImagenEjercicio(file)
    expect(deniedRes.ok).toBe(false)
  })
})
