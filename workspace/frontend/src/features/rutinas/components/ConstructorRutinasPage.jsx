// Anchored to REQ-RUT-008, REQ-RUT-010, REQ-RUT-011
import { useState, useEffect } from 'react'
import { VStack } from '@/components/ui/VStack'
import { fetchAlumnos } from '../../../services/alumnosService'
import { useConstructorRutinas } from '../hooks/useConstructorRutinas'
import { ConstructorAlumnoHeader } from './ConstructorAlumnoHeader'
import { ConstructorDiasTabs } from './ConstructorDiasTabs'
import { RutinaEditorPanel } from './RutinaEditorPanel'
import { CatalogoSelectorModal } from './CatalogoSelectorModal'
import { PlantillasRutinaModal } from './PlantillasRutinaModal'
import { GuardarPlantillaModal } from './GuardarPlantillaModal'
import { ConstructorFeedbackAlert } from './ConstructorFeedbackAlert'
import { ConstructorEmptyState } from './ConstructorEmptyState'
import { FichaMedicaModal } from '../../alumnos/components/FichaMedicaModal'

export function ConstructorRutinasPage() {
  const [alumnos, setAlumnos] = useState([])
  const [modalCatalogo, setModalCatalogo] = useState(false)
  const [modalPlantillas, setModalPlantillas] = useState(false)
  const [modalGuardarPlantilla, setModalGuardarPlantilla] = useState(false)
  const [alumnoFicha, setAlumnoFicha] = useState(null)

  const {
    alumno,
    setAlumno,
    cantidadDias,
    diaActivo,
    setDiaActivo,
    nombreRutina,
    setNombreRutina,
    ejerciciosDia,
    rutinasSemana,
    loading,
    saving,
    mensaje,
    setMensaje,
    agregarEjercicio,
    actualizarEjercicio,
    moverEjercicio,
    eliminarEjercicio,
    aplicarRutinaAlDia,
    guardarRutina,
  } = useConstructorRutinas()

  useEffect(() => {
    fetchAlumnos()
      .then((data) => {
        const activos = (data || []).filter((a) => a.estado)
        setAlumnos(activos)
      })
      .catch(() => {
        setAlumnos([])
      })
  }, [])

  return (
    <VStack className="space-y-6 max-w-5xl mx-auto pb-12">
      <div>
        <h2 className="text-2xl font-black text-foreground tracking-tight">
          Constructor de Rutinas
        </h2>
        <p className="text-xs text-muted-foreground mt-0.5">
          Planifica y organiza el entrenamiento semanal por alumno y día
        </p>
      </div>

      <ConstructorAlumnoHeader
        alumnos={alumnos}
        alumnoSeleccionado={alumno}
        onSeleccionarAlumno={setAlumno}
        onAbrirFicha={setAlumnoFicha}
      />

      <ConstructorFeedbackAlert mensaje={mensaje} />

      {alumno ? (
        <VStack className="space-y-5">
          <ConstructorDiasTabs
            cantidadDias={cantidadDias}
            diaActivo={diaActivo}
            onSeleccionarDia={setDiaActivo}
            rutinasSemana={rutinasSemana}
          />

          <RutinaEditorPanel
            diaActivo={diaActivo}
            nombreRutina={nombreRutina}
            setNombreRutina={setNombreRutina}
            ejerciciosDia={ejerciciosDia}
            gimnasio={alumno.gimnasio}
            onAbrirCatalogo={() => setModalCatalogo(true)}
            onAbrirPlantillas={() => setModalPlantillas(true)}
            onAbrirGuardarPlantilla={() => setModalGuardarPlantilla(true)}
            onActualizarEjercicio={actualizarEjercicio}
            onMoverEjercicio={moverEjercicio}
            onEliminarEjercicio={eliminarEjercicio}
            onGuardar={guardarRutina}
            loading={loading}
            saving={saving}
          />
        </VStack>
      ) : (
        <ConstructorEmptyState />
      )}

      <CatalogoSelectorModal
        isOpen={modalCatalogo}
        onClose={() => setModalCatalogo(false)}
        onAgregarEjercicio={agregarEjercicio}
        gimnasio={alumno?.gimnasio}
        ejerciciosDia={ejerciciosDia}
      />

      <PlantillasRutinaModal
        isOpen={modalPlantillas}
        onClose={() => setModalPlantillas(false)}
        diaActivo={diaActivo}
        gimnasio={alumno?.gimnasio}
        alumnos={alumnos}
        alumnoActualId={alumno?.id_persona || null}
        onAplicar={aplicarRutinaAlDia}
      />

      <GuardarPlantillaModal
        isOpen={modalGuardarPlantilla}
        onClose={() => setModalGuardarPlantilla(false)}
        nombreInicial={nombreRutina}
        ejerciciosDia={ejerciciosDia}
        onSaved={(plantilla) =>
          setMensaje({
            tipo: 'success',
            texto: `Plantilla "${plantilla.nombre}" guardada en tu biblioteca.`,
          })
        }
      />

      <FichaMedicaModal alumno={alumnoFicha} onClose={() => setAlumnoFicha(null)} />

      {saving && (
        <div
          role="status"
          aria-live="assertive"
          className="fixed inset-0 z-[60] bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <VStack align="center" className="bg-card border border-border rounded-2xl px-6 py-5 shadow-2xl gap-3">
            <div className="size-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
            <span className="text-sm font-bold text-foreground">Guardando rutina del Día {diaActivo}...</span>
          </VStack>
        </div>
      )}
    </VStack>
  )
}

export default ConstructorRutinasPage
