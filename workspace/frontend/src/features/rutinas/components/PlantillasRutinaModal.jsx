// Anchored to REQ-PLT-004, REQ-PLT-005, REQ-PLT-006
import { useState, useEffect, useRef } from 'react'
import { Star, Copy, Trash2, Search, X, AlertTriangle } from 'lucide-react'
import { VStack } from '@/components/ui/VStack'
import { HStack } from '@/components/ui/HStack'
import { fetchPlantillasRutina, removePlantillaRutina } from '@/services/plantillasService'
import { fetchRutinasByAlumno } from '@/services/rutinasService'
import { FilterCustomSelect } from '@/features/progreso-excel/components/FilterCustomSelect'
import { checkDisponibilidadEquipamiento } from '../utils/equipamientoChecker'

export function PlantillasRutinaModal({
  isOpen,
  onClose,
  diaActivo,
  gimnasio,
  alumnos = [],
  alumnoActualId = null,
  onAplicar,
}) {
  const [tab, setTab] = useState('plantillas')
  const [plantillas, setPlantillas] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(false)
  const [sourceAlumnoId, setSourceAlumnoId] = useState('')
  const [sourceRutinas, setSourceRutinas] = useState([])
  const [loadingClone, setLoadingClone] = useState(false)
  const [confirmDeleteTarget, setConfirmDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState('')
  const cloneReqRef = useRef(0)
  const closeBtnRef = useRef(null)

  useEffect(() => {
    if (!isOpen) return
    closeBtnRef.current?.focus()
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (confirmDeleteTarget) {
          setConfirmDeleteTarget(null)
          setDeleteError('')
        } else {
          onClose()
        }
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, confirmDeleteTarget, onClose])

  useEffect(() => {
    if (!isOpen) return
    let active = true
    setLoading(true)
    fetchPlantillasRutina()
      .then((data) => {
        if (active) setPlantillas(data || [])
      })
      .catch(() => {
        if (active) setPlantillas([])
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [isOpen])

  useEffect(() => {
    cloneReqRef.current += 1
    if (!isOpen || !sourceAlumnoId) {
      setSourceRutinas([])
      setLoadingClone(false)
      return
    }
    const reqId = cloneReqRef.current
    setLoadingClone(true)
    fetchRutinasByAlumno(Number(sourceAlumnoId))
      .then((data) => {
        if (reqId === cloneReqRef.current) setSourceRutinas(data || [])
      })
      .catch(() => {
        if (reqId === cloneReqRef.current) setSourceRutinas([])
      })
      .finally(() => {
        if (reqId === cloneReqRef.current) setLoadingClone(false)
      })
  }, [isOpen, sourceAlumnoId])

  if (!isOpen) return null

  const filteredPlantillas = plantillas.filter((p) => {
    const q = search.trim().toLowerCase()
    if (!q) return true
    if (p.nombre.toLowerCase().includes(q)) return true
    if ((p.descripcion || '').toLowerCase().includes(q)) return true
    return (p.ejercicios || []).some(
      (item) =>
        (item.ejercicio?.nombre || '').toLowerCase().includes(q) ||
        (item.ejercicio?.grupo_muscular || '').toLowerCase().includes(q)
    )
  })

  const alumnoSelectOptions = [
    { value: '', label: 'Seleccioná un alumno origen...' },
    ...alumnos.map((al) => ({
      value: String(al.id_persona),
      label: `${al.nombre_completo || `${al.nombre} ${al.apellido}`}${
        Number(al.id_persona) === Number(alumnoActualId) ? ' (actual)' : ''
      }`,
    })),
  ]

  const countEquipWarnings = (ejercicios = []) =>
    ejercicios.filter((item) => checkDisponibilidadEquipamiento(item.ejercicio, gimnasio).advertencia).length

  const handleConfirmDeletePlantilla = async () => {
    if (!confirmDeleteTarget) return
    setDeleting(true)
    setDeleteError('')
    try {
      const res = await removePlantillaRutina(confirmDeleteTarget.id)
      if (!res?.ok) {
        setDeleteError(res?.error?.message || 'No se pudo eliminar la plantilla.')
        return
      }
      setPlantillas((prev) =>
        prev.filter((p) => Number(p.id) !== Number(confirmDeleteTarget.id))
      )
      setConfirmDeleteTarget(null)
    } catch (err) {
      setDeleteError(err?.message || 'Error inesperado al eliminar la plantilla.')
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Plantillas de rutinas y clonación"
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <VStack className="bg-card border border-border rounded-2xl w-full max-w-2xl max-h-[88vh] p-5 shadow-2xl gap-4">
        <HStack justify="between" align="center">
          <div>
            <h3 className="text-base font-black text-foreground">Plantillas y Clonación</h3>
            <p className="text-xs text-muted-foreground">
              Aplicá una plantilla favorita o cloná una rutina existente al Día {diaActivo}
            </p>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Cerrar plantillas"
            className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary cursor-pointer"
          >
            <X className="size-4" />
          </button>
        </HStack>

        <HStack className="gap-2 border-b border-border pb-3">
          <button
            type="button"
            onClick={() => setTab('plantillas')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
              tab === 'plantillas'
                ? 'bg-primary text-primary-foreground'
                : 'bg-secondary text-muted-foreground hover:text-foreground'
            }`}
          >
            <Star className="size-3.5" />
            Plantillas ({plantillas.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('clonar')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
              tab === 'clonar'
                ? 'bg-primary text-primary-foreground'
                : 'bg-secondary text-muted-foreground hover:text-foreground'
            }`}
          >
            <Copy className="size-3.5" />
            Clonar de Alumno
          </button>
        </HStack>

        <div className="flex-1 overflow-y-auto space-y-3 pr-1">
          {tab === 'plantillas' ? (
            <>
              <div className="relative">
                <Search className="size-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Buscar por nombre, descripción, ejercicio o grupo muscular..."
                  className="w-full rounded-xl border border-border bg-background pl-8 pr-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none"
                />
              </div>

              {loading ? (
                <p className="text-xs text-muted-foreground py-6 text-center">Cargando plantillas...</p>
              ) : filteredPlantillas.length === 0 ? (
                <p className="text-xs text-muted-foreground py-6 text-center">
                  No hay plantillas guardadas que coincidan.
                </p>
              ) : (
                filteredPlantillas.map((p) => {
                  const warnings = countEquipWarnings(p.ejercicios)
                  return (
                    <div
                      key={p.id}
                      className="rounded-xl border border-border bg-secondary/30 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="space-y-1 min-w-0">
                        <HStack align="center" className="gap-1.5 flex-wrap">
                          {p.es_favorita && <Star className="size-3.5 text-amber-700 dark:text-amber-400 fill-amber-400 shrink-0" />}
                          <span className="text-sm font-bold text-foreground">{p.nombre}</span>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-secondary text-muted-foreground">
                            {(p.ejercicios || []).length} ejercicios
                          </span>
                          {warnings > 0 && (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/30 text-amber-700 dark:text-amber-400">
                              <AlertTriangle className="size-3" />
                              {warnings} alerta{warnings > 1 ? 's' : ''} equipo
                            </span>
                          )}
                        </HStack>
                        {p.descripcion && (
                          <p className="text-xs text-muted-foreground">{p.descripcion}</p>
                        )}
                        {(p.ejercicios || []).length > 0 && (
                          <div className="flex flex-wrap gap-1 pt-1">
                            {p.ejercicios.map((item) => (
                              <span
                                key={item.id || `${item.id_ejercicio}-${item.orden}`}
                                className="text-[10px] px-2 py-0.5 rounded-md bg-background/70 border border-border/60 text-muted-foreground"
                              >
                                {item.ejercicio?.nombre || `Ejercicio #${item.id_ejercicio}`} ({item.series_objetivo}×{item.repeticiones_objetivo})
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      <HStack className="gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setDeleteError('')
                            setConfirmDeleteTarget(p)
                          }}
                          aria-label={`Eliminar plantilla ${p.nombre}`}
                          className="p-2 rounded-lg border border-border text-muted-foreground hover:text-red-700 dark:text-red-400 hover:border-red-500/40 cursor-pointer"
                        >
                          <Trash2 className="size-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onAplicar(p.nombre, p.ejercicios || [])
                            onClose()
                          }}
                          className="px-3.5 py-1.5 rounded-lg bg-primary text-primary-foreground text-xs font-bold cursor-pointer"
                        >
                          Aplicar al Día {diaActivo}
                        </button>
                      </HStack>
                    </div>
                  )
                })
              )}
            </>
          ) : (
            <VStack className="gap-3">
              <FilterCustomSelect
                id="select-alumno-clonar"
                ariaLabel="Seleccionar alumno origen para clonar"
                value={sourceAlumnoId}
                options={alumnoSelectOptions}
                onChange={setSourceAlumnoId}
              />

              {loadingClone ? (
                <p className="text-xs text-muted-foreground py-4 text-center">Cargando rutinas...</p>
              ) : sourceAlumnoId && sourceRutinas.length === 0 ? (
                <p className="text-xs text-muted-foreground py-4 text-center">
                  Este alumno no tiene rutinas activas para clonar.
                </p>
              ) : (
                sourceRutinas.map((r) => {
                  const warnings = countEquipWarnings(r.ejercicios)
                  return (
                    <div
                      key={r.id}
                      className="rounded-xl border border-border bg-secondary/30 p-3.5 flex items-center justify-between gap-3"
                    >
                      <div className="space-y-1 min-w-0">
                        <HStack align="center" className="gap-2 flex-wrap">
                          <span className="text-xs font-black text-primary">Día {r.numero_dia}</span>
                          <span className="text-sm font-bold text-foreground truncate">{r.nombre_rutina}</span>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-secondary text-muted-foreground">
                            {(r.ejercicios || []).length} ejercicios
                          </span>
                          {warnings > 0 && (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/30 text-amber-700 dark:text-amber-400">
                              <AlertTriangle className="size-3" />
                              {warnings} alerta{warnings > 1 ? 's' : ''} equipo
                            </span>
                          )}
                        </HStack>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          onAplicar(r.nombre_rutina, r.ejercicios || [])
                          onClose()
                        }}
                        className="px-3.5 py-1.5 rounded-lg bg-primary text-primary-foreground text-xs font-bold cursor-pointer shrink-0"
                      >
                        Clonar al Día {diaActivo}
                      </button>
                    </div>
                  )
                })
              )}
            </VStack>
          )}
        </div>
      </VStack>

      {confirmDeleteTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Confirmar eliminación de plantilla"
          className="fixed inset-0 z-[60] bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <VStack className="bg-card border border-border rounded-2xl w-full max-w-sm p-5 shadow-2xl gap-4">
            <VStack className="gap-1.5">
              <h4 className="text-base font-black text-foreground">¿Eliminar plantilla?</h4>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Vas a eliminar permanentemente la plantilla{' '}
                <span className="font-bold text-foreground">«{confirmDeleteTarget.nombre}»</span>.
                Esta acción no se puede deshacer.
              </p>
            </VStack>
            {deleteError && (
              <div role="alert" className="rounded-lg border border-red-500/30 bg-red-500/10 p-2 text-xs text-red-700 dark:text-red-400">
                {deleteError}
              </div>
            )}
            <HStack justify="end" className="gap-2">
              <button
                type="button"
                disabled={deleting}
                onClick={() => {
                  setDeleteError('')
                  setConfirmDeleteTarget(null)
                }}
                className="px-3.5 py-2 rounded-xl border border-border bg-secondary text-xs font-bold text-foreground disabled:opacity-50 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleConfirmDeletePlantilla}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-black disabled:opacity-50 cursor-pointer"
              >
                {deleting ? 'Eliminando...' : 'Sí, eliminar'}
              </button>
            </HStack>
          </VStack>
        </div>
      )}
    </div>
  )
}
