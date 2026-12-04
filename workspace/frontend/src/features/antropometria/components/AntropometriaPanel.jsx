// Anchored to REQ-ANT-006, REQ-ANT-007, REQ-ANT-009
import { Scale } from 'lucide-react'
import { HStack } from '@/components/ui/HStack'
import { VStack } from '@/components/ui/VStack'
import { useAntropometria } from '../hooks/useAntropometria'
import { AntropometriaChart } from './AntropometriaChart'
import { AntropometriaForm } from './AntropometriaForm'
import { AntropometriaHistoryList } from './AntropometriaHistoryList'

export function AntropometriaPanel({
  idPersona,
  defaultAlturaCm,
  defaultPesoKg,
  showImc = true,
  canManage = false,
  onChanged,
}) {
  const {
    medicionesAsc,
    medicionesDesc,
    loading,
    saving,
    errorMsg,
    registrarMedicion,
    eliminarMedicion,
  } = useAntropometria(idPersona, onChanged)

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900 p-4 shadow-lg">
      <VStack className="gap-3.5">
        <HStack justify="between" align="center" className="flex-wrap gap-2">
          <HStack align="center" className="gap-2">
            <div className="flex size-8 items-center justify-center rounded-lg bg-primary/15 text-primary">
              <Scale className="size-4" />
            </div>
            <VStack className="gap-0">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Evolución Corporal
              </span>
              <h3 className="text-sm font-black text-white">
                {showImc ? 'Historial Antropométrico (Peso e IMC)' : 'Historial de Peso Corporal'}
              </h3>
            </VStack>
          </HStack>

          <span className="text-xs font-semibold text-slate-400">
            {medicionesDesc.length}{' '}
            {medicionesDesc.length === 1 ? 'medición' : 'mediciones'}
          </span>
        </HStack>

        {errorMsg && (
          <div role="alert" className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-400">
            {errorMsg}
          </div>
        )}

        {loading ? (
          <div className="py-6 text-center text-xs text-slate-400">Cargando mediciones...</div>
        ) : (
          <VStack className="gap-3.5">
            <AntropometriaChart dataAsc={medicionesAsc} showImc={showImc} />

            {canManage && (
              <AntropometriaForm
                defaultAlturaCm={defaultAlturaCm}
                defaultPesoKg={defaultPesoKg}
                saving={saving}
                onSubmit={registrarMedicion}
              />
            )}

            <AntropometriaHistoryList
              medicionesDesc={medicionesDesc}
              showImc={showImc}
              canManage={canManage}
              onDelete={eliminarMedicion}
            />
          </VStack>
        )}
      </VStack>
    </div>
  )
}
