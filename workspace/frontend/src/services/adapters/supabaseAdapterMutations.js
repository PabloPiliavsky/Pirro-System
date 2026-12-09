// Anchored to REQ-GYM-002, REQ-GYM-004, REQ-EJE-002, REQ-EJE-005

export async function saveGimnasioSupabase(supabase, payload) {
  const { data, error } = await supabase.rpc('guardar_gimnasio_completo', { payload })
  if (error) throw error
  return data
}

export async function deleteGimnasioSupabase(supabase, id) {
  const { error } = await supabase.from('gimnasios').update({ estado: false }).eq('id', Number(id))
  if (error) throw error
  return true
}

export async function saveEjercicioSupabase(supabase, payload) {
  const ejerRow = {
    nombre: payload.nombre.trim(),
    grupo_muscular: payload.grupo_muscular.trim(),
    requiere_equipamiento: Boolean(payload.requiere_equipamiento),
    id_equipamiento_requerido: payload.requiere_equipamiento
      ? Number(payload.id_equipamiento_requerido)
      : null,
    indicaciones: payload.indicaciones || null,
    url_video: payload.url_video || null,
    url_imagen: payload.url_imagen?.trim() || null,
  }
  if (typeof payload.estado === 'boolean') ejerRow.estado = payload.estado

  let id = payload.id
  if (id) {
    const { error } = await supabase.from('ejercicios').update(ejerRow).eq('id', Number(id))
    if (error) throw error
  } else {
    const { data: myPersonaId, error: idErr } = await supabase.rpc('get_my_persona_id')
    if (idErr || !myPersonaId) {
      throw idErr || new Error('No se pudo resolver el profesor autenticado.')
    }
    ejerRow.id_profesor = myPersonaId
    ejerRow.estado = true
    const { data, error } = await supabase.from('ejercicios').insert(ejerRow).select().single()
    if (error) throw error
    id = data.id
  }
  return { id, ...ejerRow }
}

export async function deleteEjercicioSupabase(supabase, id) {
  const { error } = await supabase.from('ejercicios').update({ estado: false }).eq('id', Number(id))
  if (error) throw error
  return true
}

const EXERCISE_IMAGES_BUCKET = 'ejercicios-imagenes'

async function fileToUploadBody(file) {
  if (typeof file.arrayBuffer === 'function') return file.arrayBuffer()
  if (typeof FileReader !== 'undefined' && file instanceof Blob) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(reader.result)
      reader.onerror = () => reject(new Error('No se pudo leer el archivo de imagen.'))
      reader.readAsArrayBuffer(file)
    })
  }
  return file
}

export async function uploadEjercicioImageSupabase(supabase, file) {
  const { data: { user }, error: authErr } = await supabase.auth.getUser()
  if (authErr || !user) {
    throw authErr || new Error('Debés iniciar sesión para subir imágenes.')
  }

  const rawExt = String(file.name || '').split('.').pop()?.toLowerCase() || ''
  const ext = ['jpg', 'jpeg', 'png', 'webp', 'gif'].includes(rawExt)
    ? rawExt
    : (file.type?.split('/')[1] || 'png')
  const uniqueId =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
  const path = `${user.id}/${uniqueId}.${ext}`

  const body = await fileToUploadBody(file)

  const { error: uploadError } = await supabase.storage
    .from(EXERCISE_IMAGES_BUCKET)
    .upload(path, body, {
      contentType: file.type,
      cacheControl: '3600',
      upsert: true,
    })

  if (uploadError) throw uploadError

  const { data } = supabase.storage.from(EXERCISE_IMAGES_BUCKET).getPublicUrl(path)
  return { url: data.publicUrl, path }
}

export async function saveEquipamientoSupabase(supabase, payload) {
  const eqRow = {
    nombre: payload.nombre.trim(),
    categoria: payload.categoria || 'maquina',
    descripcion: payload.descripcion || null,
  }
  const { data, error } = await supabase.from('equipamiento').insert(eqRow).select().single()
  if (error) throw error
  return data
}

export async function createAlumnoSupabase(supabase, payload) {
  const { data, error } = await supabase.rpc('alta_alumno_profesor', { payload })
  if (error) {
    const err = new Error(error.message)
    err.code = error.code || 'SUPABASE_RPC_ERROR'
    throw err
  }
  if (!data?.ok) {
    const err = new Error(data?.error?.message || 'Error al crear alumno')
    err.code = data?.error?.code || 'SUPABASE_RPC_ERROR'
    throw err
  }
  return data
}

export async function updateAlumnoSupabase(supabase, idPersona, payload) {
  const id = Number(idPersona)
  const { data: persona, error: pErr } = await supabase
    .from('personas')
    .select('id_usuario')
    .eq('id', id)
    .single()
  if (pErr) throw pErr

  const personaUpdates = {}
  if (payload.nombre) personaUpdates.nombre = payload.nombre.trim()
  if (payload.apellido) personaUpdates.apellido = payload.apellido.trim()
  if (payload.telefono !== undefined) personaUpdates.telefono = payload.telefono?.trim() || null
  if (payload.fecha_nacimiento !== undefined) personaUpdates.fecha_nacimiento = payload.fecha_nacimiento || null
  if (payload.url_foto !== undefined) personaUpdates.url_foto = payload.url_foto || null

  if (Object.keys(personaUpdates).length > 0) {
    const { error } = await supabase.from('personas').update(personaUpdates).eq('id', id)
    if (error) throw error
  }

  const perfilUpdates = {}
  if (payload.id_gimnasio !== undefined) {
    perfilUpdates.id_gimnasio = payload.id_gimnasio ? Number(payload.id_gimnasio) : null
  }
  if (payload.altura_cm !== undefined) {
    perfilUpdates.altura_cm = payload.altura_cm ? Number(payload.altura_cm) : null
  }
  if (payload.peso_kg !== undefined) {
    perfilUpdates.peso_kg = payload.peso_kg ? Number(payload.peso_kg) : null
  }
  if (payload.salud_enfermedades !== undefined) {
    perfilUpdates.salud_enfermedades = payload.salud_enfermedades?.trim() || null
  }
  if (payload.fecha_ingreso) perfilUpdates.fecha_ingreso = payload.fecha_ingreso
  if (payload.cantidad_dias_rutina !== undefined) {
    perfilUpdates.cantidad_dias_rutina = Number(payload.cantidad_dias_rutina)
  }
  if (payload.mostrar_imc !== undefined) {
    perfilUpdates.mostrar_imc = Boolean(payload.mostrar_imc)
  }
  if (payload.comentario !== undefined) {
    perfilUpdates.comentario = payload.comentario?.trim() || null
  }

  if (Object.keys(perfilUpdates).length > 0) {
    const { error } = await supabase.from('perfil_alumno').update(perfilUpdates).eq('id_persona', id)
    if (error) throw error
  }

  if (payload.email && persona?.id_usuario) {
    const { error } = await supabase
      .from('usuarios')
      .update({ email: payload.email.trim().toLowerCase() })
      .eq('id', persona.id_usuario)
    if (error) throw error
  }

  return { id_persona: id }
}

export async function setAlumnoEstadoSupabase(supabase, idPersona, nuevoEstado) {
  const id = Number(idPersona)
  const { data: persona, error: pErr } = await supabase
    .from('personas')
    .select('id_usuario')
    .eq('id', id)
    .single()
  if (pErr) throw pErr

  const { error: errP } = await supabase
    .from('personas')
    .update({ estado: Boolean(nuevoEstado) })
    .eq('id', id)
  if (errP) throw errP

  if (persona?.id_usuario) {
    const { error: errU } = await supabase
      .from('usuarios')
      .update({ estado: Boolean(nuevoEstado) })
      .eq('id', persona.id_usuario)
    if (errU) throw errU
  }
  return true
}

export async function saveRutinaCompletaSupabase(supabase, payload) {
  const { data, error } = await supabase.rpc('guardar_rutina_completa', { payload })
  if (error) throw error
  return data
}

export async function deleteRutinaSupabase(supabase, idRutina) {
  const { error } = await supabase
    .from('rutinas')
    .update({ activa: false })
    .eq('id', Number(idRutina))
  if (error) throw error
  return true
}
