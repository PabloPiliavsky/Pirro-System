// Anchored to REQ-PLT-002, REQ-PLT-003
import { useState, useEffect } from 'react'
import { Star, X } from 'lucide-react'
import { VStack } from '@/components/ui/VStack'
import { HStack } from '@/components/ui/HStack'
import { savePlantillaRutina } from '@/services/plantillasService'

export function GuardarPlantillaModal({
  isOpen,
  onClose,
  nombreInicial = '',
  ejerciciosDia = [],
  onSaved,
}) {
  const [nombre, setNombre] = useState(nombreInicial)
  const [descripcion, setDescripcion] = useState('')
  const [esFavorita, setEsFavorita] = useState(true)
  const [saving, setSaving] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  useEffect(() => {
    if (isOpen) {
      setNombre(nombreInicial || '')
      setDescripcion('')
      setEsFavorita(true)
      setErrorMsg('')
    }
  }, [isOpen, nombreInicial])

  if (!isOpen) return null

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!nombre.trim()) {
      setErrorMsg('El nombre de la plantilla es obligatorio.')
      return
    }
    setSaving(true)
    setErrorMsg('')
    try {
      const payload = {
        nombre: nombre.trim(),
        descripcion: descripcion.trim() || null,
        es_favorita: esFavorita,
        ejercicios: ejerciciosDia.map((item, idx) => ({
          id_ejercicio: item.id_ejercicio,
          orden: idx + 1,
          series_objetivo: Number(item.series_objetivo || 3),
          repeticiones_objetivo: String(item.repeticiones_objetivo || '10-12').trim(),
          notas_profesor: item.notas_profesor?.trim() || null,
        })),
      }
      const res = await savePlantillaRutina(payload)
      if (!res?.ok) {
        setErrorMsg(res?.error?.message || 'No se pudo guardar la plantilla.')
        return
      }
      if (onSaved) onSaved(res.data)
      onClose()
    } catch (err) {
      setErrorMsg(err?.message || 'Error inesperado al guardar la plantilla.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Guardar como plantilla"
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <VStack className="bg-card border border-border rounded-2xl w-full max-w-md p-5 shadow-2xl gap-4">
        <HStack justify="between" align="center">
          <HStack align="center" className="gap-2">
            <Star className="size-4 text-amber-700 dark:text-amber-400" />
            <h3 className="text-base font-black text-foreground">Guardar como Plantilla</h3>
          </HStack>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar modal"
            className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary cursor-pointer"
          >
            <X className="size-4" />
          </button>
        </HStack>

        {errorMsg && (
          <div role="alert" className="rounded-lg border border-red-500/30 bg-red-500/10 p-2.5 text-xs text-red-700 dark:text-red-400">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} autoComplete="off" className="space-y-3">
          <VStack className="gap-1">
            <label htmlFor="plantilla-nombre-input" className="text-xs font-bold text-foreground">
              Nombre de la plantilla *
            </label>
            <input
              id="plantilla-nombre-input"
              type="text"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              placeholder="Ej: Torso Fuerza Base"
              required
              className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
            />
          </VStack>

          <VStack className="gap-1">
            <label htmlFor="plantilla-desc-input" className="text-xs font-bold text-foreground">
              Descripción (opcional)
            </label>
            <input
              id="plantilla-desc-input"
              type="text"
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              placeholder="Ej: Enfoque hipertrofia tren superior"
              className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none"
            />
          </VStack>

          <label className="inline-flex items-center gap-2 text-xs font-semibold text-foreground cursor-pointer">
            <input
              type="checkbox"
              checked={esFavorita}
              onChange={(e) => setEsFavorita(e.target.checked)}
              className="accent-primary"
            />
            Marcar como plantilla favorita
          </label>

          <HStack justify="end" className="gap-2 pt-2">
            <button
              type="button"
              disabled={saving}
              onClick={onClose}
              className="px-3.5 py-2 rounded-xl border border-border bg-secondary text-xs font-bold text-foreground disabled:opacity-50 cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving || ejerciciosDia.length === 0}
              className="px-4 py-2 rounded-xl bg-primary text-primary-foreground text-xs font-black disabled:opacity-50 cursor-pointer"
            >
              {saving ? 'Guardando...' : `Guardar (${ejerciciosDia.length} ej.)`}
            </button>
          </HStack>
        </form>
      </VStack>

      {saving && (
        <div
          role="status"
          aria-live="assertive"
          className="fixed inset-0 z-[60] bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <VStack align="center" className="bg-card border border-border rounded-2xl px-6 py-5 shadow-2xl gap-3">
            <div className="size-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
            <span className="text-sm font-bold text-foreground">Guardando plantilla...</span>
          </VStack>
        </div>
      )}
    </div>
  )
}
