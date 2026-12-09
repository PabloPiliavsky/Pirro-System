// TODO: [MOCK-CLEANUP] Eliminar este archivo cuando se retire mockAdapter y se use exclusivamente Supabase.
// Anchored to REQ-ANT-001, REQ-ANT-003, REQ-ANT-009

function ensureMedicionesTable(db) {
  if (Array.isArray(db.mediciones_antropometricas)) return db.mediciones_antropometricas
  db.mediciones_antropometricas = (db.perfil_alumno || [])
    .filter((p) => Number(p.peso_kg) > 0 && Number(p.altura_cm) > 0)
    .map((p, idx) => ({
      id: idx + 1,
      id_persona: p.id_persona,
      fecha_medicion: p.fecha_ingreso || new Date().toISOString().slice(0, 10),
      peso_kg: Number(p.peso_kg),
      altura_cm: Number(p.altura_cm),
      notas: 'Medición inicial migrada desde ficha del alumno.',
    }))
  return db.mediciones_antropometricas
}

function sortDesc(list) {
  return [...list].sort(
    (a, b) => b.fecha_medicion.localeCompare(a.fecha_medicion) || Number(b.id) - Number(a.id)
  )
}

function syncPerfilAlumnoMock(db, idPersona) {
  const mediciones = sortDesc(
    ensureMedicionesTable(db).filter((m) => Number(m.id_persona) === Number(idPersona))
  )
  const latest = mediciones[0]
  const perfil = db.perfil_alumno.find((p) => Number(p.id_persona) === Number(idPersona))
  if (!perfil) return
  if (latest) {
    perfil.peso_kg = Number(latest.peso_kg)
    perfil.altura_cm = Number(latest.altura_cm)
  } else {
    perfil.peso_kg = null
    perfil.altura_cm = null
  }
}

export function buildMedicionesByAlumnoMock(db, idPersona) {
  const list = ensureMedicionesTable(db).filter(
    (m) => Number(m.id_persona) === Number(idPersona)
  )
  return sortDesc(list)
}

export function createMedicionAntropometricaMock(db, payload) {
  const table = ensureMedicionesTable(db)
  const nextId = table.reduce((max, m) => Math.max(max, Number(m.id)), 0) + 1
  const nueva = {
    id: nextId,
    id_persona: Number(payload.id_persona),
    fecha_medicion: String(payload.fecha_medicion).trim(),
    peso_kg: Number(payload.peso_kg),
    altura_cm: Number(payload.altura_cm),
    notas: payload.notas ? String(payload.notas).trim() : null,
  }
  table.push(nueva)
  syncPerfilAlumnoMock(db, nueva.id_persona)
  return nueva
}

export function deleteMedicionAntropometricaMock(db, idMedicion) {
  const table = ensureMedicionesTable(db)
  const idx = table.findIndex((m) => Number(m.id) === Number(idMedicion))
  if (idx === -1) return false
  const [removed] = table.splice(idx, 1)
  syncPerfilAlumnoMock(db, removed.id_persona)
  return true
}
