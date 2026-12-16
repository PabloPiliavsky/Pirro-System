// TODO: [MOCK-CLEANUP] Eliminar este archivo cuando se retire mockAdapter y se use exclusivamente Supabase.
// Anchored to REQ-PLT-002, REQ-PLT-004, REQ-PLT-006

const DEFAULT_PLANTILLAS = [
  {
    id: 1,
    id_profesor: 1,
    nombre: 'Torso Fuerza Base',
    descripcion: 'Empuje y tracción horizontal con trabajo de core.',
    es_favorita: true,
    created_at: '2026-10-08T10:00:00Z',
  },
  {
    id: 2,
    id_profesor: 1,
    nombre: 'Piernas Hipertrofia',
    descripcion: 'Sentadilla libre y trabajo analítico de tren inferior.',
    es_favorita: true,
    created_at: '2026-10-08T10:05:00Z',
  },
]

const DEFAULT_PLANTILLA_EJERCICIOS = [
  { id: 1, id_plantilla: 1, id_ejercicio: 1, orden: 1, series_objetivo: 4, repeticiones_objetivo: '8-10', notas_profesor: 'Controlar excéntrica en 2 segundos.' },
  { id: 2, id_plantilla: 1, id_ejercicio: 2, orden: 2, series_objetivo: 4, repeticiones_objetivo: '10-12', notas_profesor: 'Pausa breve en contracción dorsal.' },
  { id: 3, id_plantilla: 1, id_ejercicio: 6, orden: 3, series_objetivo: 3, repeticiones_objetivo: '40 seg', notas_profesor: 'Mantener pelvis neutra.' },
  { id: 4, id_plantilla: 2, id_ejercicio: 3, orden: 1, series_objetivo: 4, repeticiones_objetivo: '6-8', notas_profesor: 'Romper paralelo con control.' },
  { id: 5, id_plantilla: 2, id_ejercicio: 4, orden: 2, series_objetivo: 3, repeticiones_objetivo: '12', notas_profesor: 'Sin despegar cadera del asiento.' },
  { id: 6, id_plantilla: 2, id_ejercicio: 5, orden: 3, series_objetivo: 4, repeticiones_objetivo: '10-12', notas_profesor: 'No bloquear rodillas arriba.' },
]

function ensurePlantillasTables(db) {
  if (!Array.isArray(db.plantillas_rutina)) {
    db.plantillas_rutina = DEFAULT_PLANTILLAS.map((p) => ({ ...p }))
  }
  if (!Array.isArray(db.plantilla_ejercicios)) {
    db.plantilla_ejercicios = DEFAULT_PLANTILLA_EJERCICIOS.map((pe) => ({ ...pe }))
  }
}

export function buildPlantillasMock(db) {
  ensurePlantillasTables(db)
  return [...db.plantillas_rutina]
    .sort((a, b) => Number(Boolean(b.es_favorita)) - Number(Boolean(a.es_favorita)) || b.id - a.id)
    .map((plantilla) => {
      const ejercicios = db.plantilla_ejercicios
        .filter((pe) => Number(pe.id_plantilla) === Number(plantilla.id))
        .sort((a, b) => a.orden - b.orden)
        .map((pe) => {
          const ej = (db.ejercicios || []).find((e) => Number(e.id) === Number(pe.id_ejercicio)) || null
          const eqReq = ej?.id_equipamiento_requerido
            ? (db.equipamiento || []).find((eq) => Number(eq.id) === Number(ej.id_equipamiento_requerido)) || null
            : null
          return {
            ...pe,
            ejercicio: ej ? { ...ej, equipamiento_requerido: eqReq } : null,
          }
        })
      return { ...plantilla, ejercicios }
    })
}

export function savePlantillaMock(db, payload) {
  ensurePlantillasTables(db)
  let plantilla
  if (payload.id) {
    plantilla = db.plantillas_rutina.find((p) => Number(p.id) === Number(payload.id))
    if (!plantilla) throw new Error(`Plantilla ${payload.id} no encontrada`)
    plantilla.nombre = payload.nombre.trim()
    plantilla.descripcion = payload.descripcion?.trim() || null
    plantilla.es_favorita = payload.es_favorita !== false
  } else {
    const nextId = db.plantillas_rutina.reduce((max, p) => Math.max(max, Number(p.id)), 0) + 1
    plantilla = {
      id: nextId,
      id_profesor: 1,
      nombre: payload.nombre.trim(),
      descripcion: payload.descripcion?.trim() || null,
      es_favorita: payload.es_favorita !== false,
      created_at: new Date().toISOString(),
    }
    db.plantillas_rutina.push(plantilla)
  }

  db.plantilla_ejercicios = db.plantilla_ejercicios.filter(
    (pe) => Number(pe.id_plantilla) !== Number(plantilla.id)
  )
  let nextPeId = db.plantilla_ejercicios.reduce((max, pe) => Math.max(max, Number(pe.id)), 0) + 1
  payload.ejercicios.forEach((ej, idx) => {
    db.plantilla_ejercicios.push({
      id: nextPeId++,
      id_plantilla: plantilla.id,
      id_ejercicio: Number(ej.id_ejercicio),
      orden: idx + 1,
      series_objetivo: Number(ej.series_objetivo || 3),
      repeticiones_objetivo: String(ej.repeticiones_objetivo || '10-12').trim(),
      notas_profesor: ej.notas_profesor ? String(ej.notas_profesor).trim() : null,
    })
  })

  return {
    id: plantilla.id,
    nombre: plantilla.nombre,
    descripcion: plantilla.descripcion,
    es_favorita: plantilla.es_favorita,
  }
}

export function deletePlantillaMock(db, idPlantilla) {
  ensurePlantillasTables(db)
  const before = db.plantillas_rutina.length
  db.plantillas_rutina = db.plantillas_rutina.filter((p) => Number(p.id) !== Number(idPlantilla))
  db.plantilla_ejercicios = db.plantilla_ejercicios.filter(
    (pe) => Number(pe.id_plantilla) !== Number(idPlantilla)
  )
  return db.plantillas_rutina.length < before
}
