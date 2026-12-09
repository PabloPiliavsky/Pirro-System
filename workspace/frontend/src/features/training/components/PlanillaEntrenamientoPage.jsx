// Anchored to REQ-TRN-001, REQ-TRN-002, REQ-TRN-003, REQ-TRN-007, REQ-TRN-010, REQ-TRN-012, REQ-TMR-003, REQ-TMR-005, REQ-TMR-006, REQ-TMR-007
import { useState, useEffect, useMemo, useCallback, useRef } from 'react'
import { useAuth } from '@/features/auth/context/AuthContext'
import { getRutinasAlumno, getHistorialAlumno } from '@/services/entrenamientoService'
import { useRoutineLocalStorage } from '../hooks/useRoutineLocalStorage'
import { useRestTimer } from '../hooks/useRestTimer'
import { extractLastMarksByEjercicio, getLastMarkForSerie } from '../utils/lastMarkUtils'
import { EntrenamientoHeader } from './EntrenamientoHeader'
import { EjercicioCard } from './EjercicioCard'
import { SerieInputModal } from './SerieInputModal'
import { GuardarBatchStickyBar } from './GuardarBatchStickyBar'
import { PlanillaFeedbackAlert } from './PlanillaFeedbackAlert'
import { PlanillaVaciaCard } from './PlanillaVaciaCard'
import { RestTimerFloatingBar } from './RestTimerFloatingBar'
import { VStack } from '@/components/ui/VStack'

export function PlanillaEntrenamientoPage() {
  const { user } = useAuth()
  const idAlumno = user?.id_persona ?? user?.idPersona ?? user?.persona?.id ?? 2
  const [rutinas, setRutinas] = useState([])
  const [historial, setHistorial] = useState([])
  const [selectedRutinaId, setSelectedRutinaId] = useState(null)
  const [fecha, setFecha] = useState(() => new Date().toISOString().slice(0, 10))
  const [modal, setModal] = useState({ isOpen: false, item: null, serieNum: 1 })
  const [feedback, setFeedback] = useState(null)

  const { draft, isSaving, saveSerieDraft, updateFechaRealizacion, commitBatch } =
    useRoutineLocalStorage(idAlumno, selectedRutinaId || 0)
  const restTimer = useRestTimer()
  const activeAlumnoRef = useRef(idAlumno)
  const historyReqSeqRef = useRef(0)

  useEffect(() => {
    activeAlumnoRef.current = idAlumno
    return () => {
      activeAlumnoRef.current = null
    }
  }, [idAlumno])

  useEffect(() => {
    let active = true
    const historySeq = ++historyReqSeqRef.current
    setHistorial([])
    setModal({ isOpen: false, item: null, serieNum: 1 })

    Promise.allSettled([getRutinasAlumno(idAlumno), getHistorialAlumno(idAlumno)]).then(
      ([rutinasRes, historialRes]) => {
        if (!active) return
        if (rutinasRes.status === 'fulfilled') {
          const rutinasData = rutinasRes.value || []
          setRutinas(rutinasData)
          setSelectedRutinaId(rutinasData.length > 0 ? rutinasData[0].id : null)
        } else {
          setRutinas([])
          setSelectedRutinaId(null)
        }
        if (historySeq === historyReqSeqRef.current) {
          setHistorial(historialRes.status === 'fulfilled' ? historialRes.value || [] : [])
        }
      }
    )
    return () => {
      active = false
    }
  }, [idAlumno])

  const lastMarksMap = useMemo(() => extractLastMarksByEjercicio(historial), [historial])

  const handleSaveSerie = useCallback(
    (serieData) => {
      saveSerieDraft(serieData)
      if (restTimer.autoStart) {
        restTimer.start()
      }
    },
    [saveSerieDraft, restTimer.autoStart, restTimer.start]
  )

  useEffect(() => {
    setFeedback(null)
  }, [selectedRutinaId, fecha])

  const activeRutina = rutinas.find((r) => r.id === selectedRutinaId)
  const totalSeries = (activeRutina?.ejercicios || []).reduce((acc, e) => acc + e.series_objetivo, 0)
  const activeCompleted = draft.series.filter((s) =>
    (activeRutina?.ejercicios || []).some((e) => Number(e.id_ejercicio) === Number(s.idEjercicio))
  )

  const handleOpenModal = (item, serieNum) => {
    setModal({ isOpen: true, item, serieNum })
  }

  const handleSaveBatch = async () => {
    const targetId = idAlumno
    const res = await commitBatch()
    if (activeAlumnoRef.current !== targetId) return
    setFeedback(res)
    if (res?.ok) {
      const historySeq = ++historyReqSeqRef.current
      getHistorialAlumno(targetId)
        .then((historialData) => {
          if (activeAlumnoRef.current === targetId && historySeq === historyReqSeqRef.current) {
            setHistorial(historialData || [])
          }
        })
        .catch(() => {})
    }
  }

  if (rutinas.length === 0) return <PlanillaVaciaCard />

  return (
    <VStack className="gap-4 pb-32">
      <EntrenamientoHeader
        rutinas={rutinas}
        selectedRutinaId={selectedRutinaId}
        onSelectRutinaId={setSelectedRutinaId}
        fechaRealizacion={fecha}
        onChangeFecha={(f) => {
          setFecha(f)
          updateFechaRealizacion(f)
        }}
      />

      <PlanillaFeedbackAlert result={feedback} onDismiss={() => setFeedback(null)} />

      <RestTimerFloatingBar timer={restTimer} />

      <VStack className="gap-3">
        {(activeRutina?.ejercicios || []).map((item) => (
          <EjercicioCard
            key={item.id}
            item={item}
            draftSeries={draft.series}
            lastMark={lastMarksMap[Number(item.id_ejercicio)] || null}
            onOpenModal={handleOpenModal}
          />
        ))}
      </VStack>

      <GuardarBatchStickyBar
        completedCount={activeCompleted.length}
        totalSeriesCount={totalSeries}
        isSaving={isSaving}
        onSaveBatch={handleSaveBatch}
      />

      <SerieInputModal
        isOpen={modal.isOpen}
        onClose={() => setModal({ isOpen: false, item: null, serieNum: 1 })}
        item={modal.item}
        numeroSerie={modal.serieNum}
        initialSerie={draft.series.find(
          (s) =>
            Number(s.idEjercicio) === Number(modal.item?.id_ejercicio) &&
            Number(s.numeroSerie) === Number(modal.serieNum)
        )}
        lastMark={getLastMarkForSerie(
          lastMarksMap[Number(modal.item?.id_ejercicio)],
          modal.serieNum
        )}
        onSave={handleSaveSerie}
      />
    </VStack>
  )
}
