// TODO: [MOCK-CLEANUP] Eliminar este archivo completamente cuando la fase de desarrollo/test mock finalice y se utilice exclusivamente Supabase.
// Anchored to REQ-FND-008, REQ-FND-011, REQ-FND-012, REQ-GYM-001, REQ-EJE-001
import { createInitialMockDb } from '../seed/mockSeedData'
import { validateTrainingBatchPayload } from '../validators/trainingBatchValidator'
import { validateGimnasioPayload } from '../validators/gimnasiosValidator'
import {
  validateEjercicioPayload,
  validateEjercicioImageFile,
} from '../validators/ejerciciosValidator'
import { validateAlumnoPayload } from '../validators/alumnosValidator'
import { validateRutinaPayload } from '../validators/rutinasValidator'
import { validateMedicionPayload } from '../validators/antropometriaValidator'
import { validatePlantillaPayload } from '../validators/plantillasValidator'
import {
  buildPlantillasMock,
  savePlantillaMock,
  deletePlantillaMock,
} from './mockPlantillasAdapter'
import {
  buildMedicionesByAlumnoMock,
  createMedicionAntropometricaMock,
  deleteMedicionAntropometricaMock,
} from './mockAntropometriaAdapter'
import {
  buildAlumnosView,
  buildAlumnoByIdView,
  buildMiPerfilAlumnoView,
  buildGimnasiosView,
  buildEjerciciosView,
  buildRutinasByAlumno,
  buildSystemSummaryView,
} from './mockAdapterQueries'
import { buildHistorialByAlumno } from './mockHistorialQueries'
import {
  saveGimnasioMock,
  deleteGimnasioMock,
  saveEjercicioMock,
  deleteEjercicioMock,
  saveEquipamientoMock,
  createAlumnoMock,
  updateAlumnoMock,
  setAlumnoEstadoMock,
  saveRutinaCompletaMock,
  deleteRutinaMock,
} from './mockAdapterMutations'

export const MOCK_DB_STORAGE_KEY = 'pirro_mock_db_v1'

function loadMockDb() {
  const raw = localStorage.getItem(MOCK_DB_STORAGE_KEY)
  if (!raw) {
    const initial = createInitialMockDb()
    localStorage.setItem(MOCK_DB_STORAGE_KEY, JSON.stringify(initial))
    return initial
  }
  return JSON.parse(raw)
}

function saveMockDb(db) {
  localStorage.setItem(MOCK_DB_STORAGE_KEY, JSON.stringify(db))
}

function appendBatchRecords(db, payload) {
  const nextRegistroId =
    db.registros_rutina.reduce((max, item) => Math.max(max, item.id), 0) + 1
  let nextSerieId =
    db.detalle_series.reduce((max, item) => Math.max(max, item.id), 0) + 1

  const nuevoRegistro = {
    id: nextRegistroId,
    client_submission_id: payload.clientSubmissionId,
    id_alumno: Number(payload.idAlumno),
    id_rutina: Number(payload.idRutina),
    fecha_realizacion: payload.fechaRealizacion || new Date().toISOString().slice(0, 10),
  }

  const nuevasSeries = payload.series.map((s) => ({
    id: nextSerieId++,
    id_registro_rutina: nextRegistroId,
    id_ejercicio: Number(s.idEjercicio),
    numero_serie: Number(s.numeroSerie),
    repeticiones_objetivo: String(s.repeticionesObjetivo || '10'),
    repeticiones_realizadas: Number(s.repeticionesRealizadas),
    peso_utilizado: Number(s.pesoUtilizado),
    comentario_alumno: s.comentarioAlumno ? String(s.comentarioAlumno).trim() : null,
  }))

  db.registros_rutina.push(nuevoRegistro)
  db.detalle_series.push(...nuevasSeries)
  return nextRegistroId
}

export const mockAdapter = {
  mode: 'mock',

  async getSystemStatusSummary() {
    return buildSystemSummaryView(loadMockDb())
  },

  // TODO: [MOCK-CLEANUP] Métodos de Alumnos en MockAdapter (eliminar al migrar exclusivamente a Supabase)
  async getAlumnos() {
    return buildAlumnosView(loadMockDb())
  },

  async getAlumnoById(idPersona) {
    return buildAlumnoByIdView(loadMockDb(), idPersona)
  },

  async crearAlumno(payload) {
    const validation = validateAlumnoPayload(payload, false)
    if (!validation.ok) return validation
    try {
      const db = loadMockDb()
      const data = createAlumnoMock(db, payload)
      saveMockDb(db)
      return { ok: true, data }
    } catch (err) {
      return { ok: false, error: { code: err.code || 'MOCK_ERROR', message: err.message } }
    }
  },

  async actualizarAlumno(idPersona, payload) {
    const validation = validateAlumnoPayload(payload, true)
    if (!validation.ok) return validation
    try {
      const db = loadMockDb()
      const data = updateAlumnoMock(db, idPersona, payload)
      saveMockDb(db)
      return { ok: true, data }
    } catch (err) {
      return { ok: false, error: { code: err.code || 'MOCK_ERROR', message: err.message } }
    }
  },

  async cambiarEstadoAlumno(idPersona, nuevoEstado) {
    const db = loadMockDb()
    const success = setAlumnoEstadoMock(db, idPersona, nuevoEstado)
    saveMockDb(db)
    return { ok: success, id_persona: Number(idPersona), estado: Boolean(nuevoEstado) }
  },

  async getMiPerfilAlumno(personaId = 2) {
    return buildMiPerfilAlumnoView(loadMockDb(), personaId)
  },

  async getGimnasios() {
    return buildGimnasiosView(loadMockDb())
  },

  async getEquipamientoMaestro() {
    return loadMockDb().equipamiento
  },

  async guardarEquipamiento(payload) {
    if (!payload?.nombre?.trim()) {
      return { ok: false, error: { message: 'El nombre del equipamiento es obligatorio' } }
    }
    const db = loadMockDb()
    const data = saveEquipamientoMock(db, payload)
    saveMockDb(db)
    return { ok: true, data }
  },

  async guardarGimnasio(payload) {
    const validation = validateGimnasioPayload(payload)
    if (!validation.ok) return validation
    const db = loadMockDb()
    const data = saveGimnasioMock(db, payload)
    saveMockDb(db)
    return { ok: true, data }
  },

  async eliminarGimnasio(id) {
    const db = loadMockDb()
    const success = deleteGimnasioMock(db, id)
    saveMockDb(db)
    return { ok: success }
  },

  async getEjercicios() {
    return buildEjerciciosView(loadMockDb())
  },

  async guardarEjercicio(payload) {
    const validation = validateEjercicioPayload(payload)
    if (!validation.ok) return validation
    try {
      const db = loadMockDb()
      const data = saveEjercicioMock(db, payload)
      saveMockDb(db)
      return { ok: true, data }
    } catch (err) {
      return {
        ok: false,
        error: {
          code: 'MOCK_STORAGE_ERROR',
          message: err?.message || 'No se pudo guardar el ejercicio en almacenamiento local.',
        },
      }
    }
  },

  async eliminarEjercicio(id) {
    const db = loadMockDb()
    const success = deleteEjercicioMock(db, id)
    saveMockDb(db)
    return { ok: success }
  },

  async subirImagenEjercicio(file) {
    const validation = validateEjercicioImageFile(file)
    if (!validation.ok) return validation

    const safeName = String(file.name || 'ejercicio.png').replace(/[^a-zA-Z0-9._-]/g, '_')
    const path = `mock/${Date.now()}_${safeName}`

    if (typeof FileReader !== 'undefined' && file instanceof Blob) {
      try {
        const url = await new Promise((resolve, reject) => {
          const reader = new FileReader()
          reader.onload = () => resolve(String(reader.result || ''))
          reader.onerror = () => reject(new Error('No se pudo leer la imagen seleccionada.'))
          reader.readAsDataURL(file)
        })
        return { ok: true, url, path }
      } catch (err) {
        return { ok: false, error: { code: 'MOCK_STORAGE_ERROR', message: err.message } }
      }
    }

    return {
      ok: true,
      url: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',
      path,
    }
  },

  // TODO: [MOCK-CLEANUP] Eliminar este método mock cuando se retire mockAdapter y se use exclusivamente Supabase.
  async getRutinasByAlumno(idAlumno) {
    return buildRutinasByAlumno(loadMockDb(), idAlumno)
  },

  // TODO: [MOCK-CLEANUP] Eliminar este método mock cuando se retire mockAdapter y se use exclusivamente Supabase.
  async getHistorialByAlumno(idAlumno) {
    return buildHistorialByAlumno(loadMockDb(), idAlumno)
  },

  async getMedicionesByAlumno(idPersona) {
    return buildMedicionesByAlumnoMock(loadMockDb(), idPersona)
  },

  async registrarMedicionAntropometrica(payload) {
    const validation = validateMedicionPayload(payload)
    if (!validation.ok) return validation
    const db = loadMockDb()
    const data = createMedicionAntropometricaMock(db, payload)
    saveMockDb(db)
    return { ok: true, data }
  },

  async eliminarMedicionAntropometrica(idMedicion) {
    const db = loadMockDb()
    const success = deleteMedicionAntropometricaMock(db, idMedicion)
    saveMockDb(db)
    return { ok: success }
  },

  // TODO: [MOCK-CLEANUP] Eliminar este método mock cuando se retire mockAdapter y se use exclusivamente Supabase.
  async guardarRutinaCompleta(payload) {
    const validation = validateRutinaPayload(payload)
    if (!validation.ok) return validation
    const db = loadMockDb()
    const data = saveRutinaCompletaMock(db, payload)
    saveMockDb(db)
    return { ok: true, data }
  },

  // TODO: [MOCK-CLEANUP] Eliminar este método mock cuando se retire mockAdapter y se use exclusivamente Supabase.
  async eliminarRutina(idRutina) {
    const db = loadMockDb()
    const success = deleteRutinaMock(db, idRutina)
    saveMockDb(db)
    return { ok: success }
  },

  async getPlantillasRutina() {
    return buildPlantillasMock(loadMockDb())
  },

  async guardarPlantillaRutina(payload) {
    const validation = validatePlantillaPayload(payload)
    if (!validation.ok) return validation
    const db = loadMockDb()
    const data = savePlantillaMock(db, payload)
    saveMockDb(db)
    return { ok: true, data }
  },

  async eliminarPlantillaRutina(idPlantilla) {
    const db = loadMockDb()
    const success = deletePlantillaMock(db, idPlantilla)
    saveMockDb(db)
    return { ok: success }
  },

  async getDashboardProfesor() {
    const db = loadMockDb()
    const alumnos = buildAlumnosView(db)
    const registros = (db.registros_rutina || []).map((r) => ({
      id: r.id,
      id_alumno: r.id_alumno,
      id_rutina: r.id_rutina,
      fecha_realizacion: r.fecha_realizacion,
    }))
    return { alumnos, registros }
  },

  async guardarEntrenamientoBatch(payload) {
    const validation = validateTrainingBatchPayload(payload)
    if (!validation.ok) return validation

    const db = loadMockDb()
    const existing = db.registros_rutina.find(
      (reg) => reg.client_submission_id === payload.clientSubmissionId
    )
    if (existing) {
      return { ok: true, idRegistro: existing.id, idempotent: true }
    }

    const idRegistro = appendBatchRecords(db, payload)
    saveMockDb(db)
    return { ok: true, idRegistro, idempotent: false }
  },

  async resetMockDatabase() {
    saveMockDb(createInitialMockDb())
    return { ok: true, restored: true }
  },
}
