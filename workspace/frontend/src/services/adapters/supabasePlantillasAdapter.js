// Anchored to REQ-PLT-001, REQ-PLT-002, REQ-PLT-006

export async function fetchPlantillasSupabase(supabase) {
  const { data, error } = await supabase
    .from('plantillas_rutina')
    .select(
      'id, id_profesor, nombre, descripcion, es_favorita, created_at, ejercicios:plantilla_ejercicios(id, id_plantilla, id_ejercicio, orden, series_objetivo, repeticiones_objetivo, notas_profesor, ejercicio:ejercicios(*, equipamiento_requerido:equipamiento(*)))'
    )
    .order('es_favorita', { ascending: false })
    .order('id', { ascending: false })

  if (error) throw error
  return (data || []).map((row) => ({
    ...row,
    ejercicios: [...(row.ejercicios || [])].sort((a, b) => a.orden - b.orden),
  }))
}

export async function savePlantillaSupabase(supabase, payload) {
  const { data, error } = await supabase.rpc('guardar_plantilla_rutina', { payload })
  if (error) throw error
  return data
}

export async function deletePlantillaSupabase(supabase, idPlantilla) {
  const { error } = await supabase
    .from('plantillas_rutina')
    .delete()
    .eq('id', Number(idPlantilla))
  if (error) throw error
  return true
}
