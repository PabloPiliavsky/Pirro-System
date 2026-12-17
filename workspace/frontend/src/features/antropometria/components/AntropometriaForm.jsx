// Anchored to REQ-ANT-003, REQ-ANT-004, REQ-ANT-007, REQ-ANT-009
import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { DateFilterInput } from '@/features/progreso-excel/components/DateFilterInput'
import { isoToDmy, dmyToIso } from '@/features/progreso-excel/utils/progresoDateUtils'
import { PlusCircle } from 'lucide-react'

export function AntropometriaForm({ defaultAlturaCm = '', defaultPesoKg = '', saving, onSubmit }) {
  const [fechaDmy, setFechaDmy] = useState(() => isoToDmy(new Date().toISOString().slice(0, 10)))
  const [pesoKg, setPesoKg] = useState(defaultPesoKg ? String(defaultPesoKg) : '')
  const [alturaCm, setAlturaCm] = useState(defaultAlturaCm ? String(defaultAlturaCm) : '')
  const [notas, setNotas] = useState('')

  useEffect(() => {
    if (defaultAlturaCm) setAlturaCm(String(defaultAlturaCm))
    if (defaultPesoKg) setPesoKg(String(defaultPesoKg))
  }, [defaultAlturaCm, defaultPesoKg])

  async function handleFormSubmit(e) {
    e.preventDefault()
    const fechaIso = dmyToIso(fechaDmy)
    const res = await onSubmit({
      fecha_medicion: fechaIso,
      peso_kg: Number(pesoKg),
      altura_cm: Number(alturaCm),
      notas,
    })
    if (res?.ok) {
      setNotas('')
    }
  }

  return (
    <form
      onSubmit={handleFormSubmit}
      className="rounded-xl border border-border bg-background/80 p-3.5 space-y-3"
    >
      <div className="text-xs font-bold uppercase tracking-wider text-primary">
        Registrar Nueva Medición
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-12 items-end gap-2.5">
        <div className="sm:col-span-4">
          <DateFilterInput
            id="antropometria-fecha"
            label="Fecha Medición"
            valueDmy={fechaDmy}
            onChangeDmy={setFechaDmy}
          />
        </div>
        <div className="sm:col-span-2 flex flex-col gap-1">
          <label htmlFor="antropometria-peso" className="text-xs font-semibold text-muted-foreground">
            Peso (kg)
          </label>
          <input
            id="antropometria-peso"
            type="number"
            step="0.1"
            min="1"
            required
            value={pesoKg}
            onChange={(e) => setPesoKg(e.target.value)}
            placeholder="79.5"
            className="min-h-10 rounded-xl border border-border bg-card px-3 py-1.5 text-xs font-mono font-bold text-foreground text-center focus:outline-none focus:border-primary"
          />
        </div>
        <div className="sm:col-span-2 flex flex-col gap-1">
          <label htmlFor="antropometria-altura" className="text-xs font-semibold text-muted-foreground">
            Altura (cm)
          </label>
          <input
            id="antropometria-altura"
            type="number"
            step="0.1"
            min="1"
            required
            value={alturaCm}
            onChange={(e) => setAlturaCm(e.target.value)}
            placeholder="178"
            className="min-h-10 rounded-xl border border-border bg-card px-3 py-1.5 text-xs font-mono font-bold text-foreground text-center focus:outline-none focus:border-primary"
          />
        </div>
        <div className="sm:col-span-4 flex flex-col gap-1">
          <label htmlFor="antropometria-notas" className="text-xs font-semibold text-muted-foreground">
            Notas (opcional)
          </label>
          <input
            id="antropometria-notas"
            type="text"
            value={notas}
            onChange={(e) => setNotas(e.target.value)}
            placeholder="Ej: Control mensual en ayunas"
            className="min-h-10 rounded-xl border border-border bg-card px-3 py-1.5 text-xs text-foreground focus:outline-none focus:border-primary"
          />
        </div>
      </div>
      <div className="flex justify-end">
        <Button
          type="submit"
          disabled={saving}
          size="sm"
          className="gap-1.5 bg-primary text-primary-foreground font-bold rounded-xl cursor-pointer"
        >
          <PlusCircle className="size-3.5" />
          {saving ? 'Guardando...' : 'Guardar Medición'}
        </Button>
      </div>
    </form>
  )
}
