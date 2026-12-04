// Anchored to REQ-ANT-001, REQ-ANT-002, REQ-ANT-003, REQ-ANT-009

export async function fetchMedicionesSupabase(supabase, idPersona) {
  const { data, error } = await supabase
    .from('mediciones_antropometricas')
    .select('id, id_persona, fecha_medicion, peso_kg, altura_cm, notas, created_at')
    .eq('id_persona', Number(idPersona))
    .order('fecha_medicion', { ascending: false })
    .order('id', { ascending: false })

  if (error) throw error
  return (data || []).map((row) => ({
    ...row,
    peso_kg: Number(row.peso_kg),
    altura_cm: Number(row.altura_cm),
  }))
}

export async function insertMedicionSupabase(supabase, payload) {
  const { data, error } = await supabase
    .from('mediciones_antropometricas')
    .insert({
      id_persona: Number(payload.id_persona),
      fecha_medicion: String(payload.fecha_medicion).trim(),
      peso_kg: Number(payload.peso_kg),
      altura_cm: Number(payload.altura_cm),
      notas: payload.notas ? String(payload.notas).trim() : null,
    })
    .select('id, id_persona, fecha_medicion, peso_kg, altura_cm, notas, created_at')
    .single()

  if (error) throw error
  return {
    ...data,
    peso_kg: Number(data.peso_kg),
    altura_cm: Number(data.altura_cm),
  }
}

export async function deleteMedicionSupabase(supabase, idMedicion) {
  const { error } = await supabase
    .from('mediciones_antropometricas')
    .delete()
    .eq('id', Number(idMedicion))

  if (error) throw error
  return true
}
