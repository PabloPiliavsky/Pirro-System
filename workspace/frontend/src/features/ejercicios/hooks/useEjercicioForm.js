// Anchored to REQ-EJE-002, REQ-EJE-003, REQ-EJE-006, REQ-IMG-003, REQ-IMG-004
import { useState, useRef, useEffect } from 'react'
import { uploadEjercicioImage } from '@/services/ejerciciosService'

export function useEjercicioForm({ ejercicio, onSave, onClose }) {
  const [nombre, setNombre] = useState(ejercicio?.nombre || '')

  const initialMuscles = ejercicio?.grupo_muscular
    ? ejercicio.grupo_muscular.split(/[,/]/).map((m) => m.trim()).filter(Boolean)
    : ['Pectorales']

  const [selectedMuscles, setSelectedMuscles] = useState(initialMuscles)
  const [requiereEq, setRequiereEq] = useState(Boolean(ejercicio?.requiere_equipamiento))
  const [idEqRequerido, setIdEqRequerido] = useState(ejercicio?.id_equipamiento_requerido || '')
  const [indicaciones, setIndicaciones] = useState(ejercicio?.indicaciones || '')
  const [urlVideo, setUrlVideo] = useState(ejercicio?.url_video || '')
  const [urlImagen, setUrlImagen] = useState(ejercicio?.url_imagen || '')
  const [uploadingImage, setUploadingImage] = useState(false)
  const [imageError, setImageError] = useState('')
  const [estado, setEstado] = useState(ejercicio?.estado !== undefined ? ejercicio.estado : true)

  const [submitting, setSubmitting] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const mountedRef = useRef(true)
  const uploadSeqRef = useRef(0)

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
      uploadSeqRef.current += 1
    }
  }, [])

  const handleChangeUrlImagen = (nextUrl) => {
    uploadSeqRef.current += 1
    setUploadingImage(false)
    setImageError('')
    setUrlImagen(nextUrl)
  }

  const toggleMuscle = (muscle) => {
    setSelectedMuscles((prev) =>
      prev.includes(muscle) ? prev.filter((m) => m !== muscle) : [...prev, muscle]
    )
  }

  const handleUploadImage = async (file) => {
    const seq = ++uploadSeqRef.current
    setUploadingImage(true)
    setImageError('')
    try {
      const res = await uploadEjercicioImage(file)
      if (!mountedRef.current || seq !== uploadSeqRef.current) return
      if (!res.ok) {
        setImageError(res.error?.message || 'No se pudo subir la imagen.')
        return
      }
      setUrlImagen(res.url)
    } catch (err) {
      if (mountedRef.current && seq === uploadSeqRef.current) {
        setImageError(err?.message || 'Error inesperado al subir la imagen.')
      }
    } finally {
      if (mountedRef.current && seq === uploadSeqRef.current) setUploadingImage(false)
    }
  }

  const isFormValid =
    Boolean(nombre.trim()) &&
    selectedMuscles.length > 0 &&
    (!requiereEq || Boolean(idEqRequerido)) &&
    !uploadingImage

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!nombre.trim()) {
      setErrorMsg('El nombre del ejercicio es obligatorio')
      return
    }
    if (selectedMuscles.length === 0) {
      setErrorMsg('Debes seleccionar al menos un grupo muscular')
      return
    }
    if (requiereEq && !idEqRequerido) {
      setErrorMsg('Debes seleccionar el equipamiento requerido')
      return
    }

    setSubmitting(true)
    setErrorMsg('')

    const payload = {
      ...(ejercicio?.id ? { id: ejercicio.id } : {}),
      nombre: nombre.trim(),
      grupo_muscular: selectedMuscles.join(', '),
      requiere_equipamiento: requiereEq,
      id_equipamiento_requerido: requiereEq ? Number(idEqRequerido) : null,
      indicaciones: indicaciones.trim() || null,
      url_video: urlVideo.trim() || null,
      url_imagen: urlImagen.trim() || null,
      estado,
    }

    try {
      const res = await onSave(payload)
      if (!mountedRef.current) return
      if (res?.ok) {
        onClose()
      } else {
        setErrorMsg(res?.error?.message || 'Error al guardar el ejercicio')
      }
    } catch (err) {
      if (mountedRef.current) {
        setErrorMsg(err?.message || 'Error inesperado al guardar el ejercicio')
      }
    } finally {
      if (mountedRef.current) setSubmitting(false)
    }
  }

  return {
    nombre,
    setNombre,
    selectedMuscles,
    toggleMuscle,
    requiereEq,
    setRequiereEq,
    idEqRequerido,
    setIdEqRequerido,
    indicaciones,
    setIndicaciones,
    urlVideo,
    setUrlVideo,
    urlImagen,
    setUrlImagen: handleChangeUrlImagen,
    uploadingImage,
    imageError,
    handleUploadImage,
    estado,
    setEstado,
    submitting,
    errorMsg,
    isFormValid,
    handleSubmit,
  }
}
