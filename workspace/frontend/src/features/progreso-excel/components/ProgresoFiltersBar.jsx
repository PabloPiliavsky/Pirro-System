// Anchored to REQ-PRG-004, REQ-PRG-006, REQ-PRG-012
import { Button } from '@/components/ui/button'
import { HStack } from '@/components/ui/HStack'
import { VStack } from '@/components/ui/VStack'
import { DateFilterInput } from './DateFilterInput'
import { FilterCustomSelect } from './FilterCustomSelect'
import { ProgresoViewModeToggle } from './ProgresoViewModeToggle'
import { Filter, RotateCcw, CheckCircle2 } from 'lucide-react'

export function ProgresoFiltersBar({
  draftFilters,
  onChangeDraftFilter,
  onApplyFilters,
  onResetFilters,
  hasPendingChanges,
  rutinasDisponibles,
  ejerciciosDisponibles,
  viewMode,
  onChangeViewMode,
}) {
  const rutinaOptions = [
    { value: 'all', label: 'Todas las rutinas' },
    ...rutinasDisponibles.map((r) => ({
      value: String(r.id),
      label: `Día ${r.numero_dia} — ${r.nombre_rutina}`,
    })),
  ]

  const ejercicioOptions = [
    { value: 'all', label: 'Todos los ejercicios' },
    ...ejerciciosDisponibles.map((ej) => ({
      value: String(ej.id),
      label: ej.nombre,
    })),
  ]

  function handleFormSubmit(e) {
    e.preventDefault()
    onApplyFilters()
  }

  return (
    <div className="bg-card border border-border rounded-xl p-4 shadow-sm">
      <form onSubmit={handleFormSubmit}>
        <VStack className="gap-3.5">
          <HStack justify="between" align="center" className="flex-wrap gap-2">
            <HStack align="center" className="gap-2">
              <Filter className="size-4 text-primary" />
              <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Filtros de Evolución y Modo de Vista
              </span>
            </HStack>
            <ProgresoViewModeToggle viewMode={viewMode} onChangeViewMode={onChangeViewMode} />
          </HStack>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 items-end gap-3">
            <div className="lg:col-span-2">
              <DateFilterInput
                id="filtro-fecha-desde"
                label="Fecha Desde"
                valueDmy={draftFilters.fechaDesde}
                onChangeDmy={(val) => onChangeDraftFilter('fechaDesde', val)}
              />
            </div>

            <div className="lg:col-span-2">
              <DateFilterInput
                id="filtro-fecha-hasta"
                label="Fecha Hasta"
                valueDmy={draftFilters.fechaHasta}
                onChangeDmy={(val) => onChangeDraftFilter('fechaHasta', val)}
              />
            </div>

            <div className="lg:col-span-3 flex flex-col gap-1">
              <label htmlFor="filtro-rutina" className="text-xs font-semibold text-muted-foreground">
                Rutina
              </label>
              <FilterCustomSelect
                id="filtro-rutina"
                ariaLabel="Filtrar por rutina"
                value={draftFilters.idRutina}
                options={rutinaOptions}
                onChange={(val) => onChangeDraftFilter('idRutina', val)}
              />
            </div>

            <div className="lg:col-span-2 flex flex-col gap-1 min-w-0">
              <label htmlFor="filtro-ejercicio" className="text-xs font-semibold text-muted-foreground">
                Ejercicio
              </label>
              <FilterCustomSelect
                id="filtro-ejercicio"
                ariaLabel="Filtrar por ejercicio"
                value={draftFilters.idEjercicio}
                options={ejercicioOptions}
                onChange={(val) => onChangeDraftFilter('idEjercicio', val)}
              />
            </div>

            <div className="lg:col-span-3 flex items-center gap-2 min-w-0">
              <Button
                type="submit"
                className={`min-h-10 flex-1 min-w-0 gap-1.5 text-xs font-bold rounded-xl cursor-pointer ${
                  hasPendingChanges
                    ? 'bg-primary text-primary-foreground shadow-md ring-2 ring-primary/40'
                    : 'bg-primary/90 text-primary-foreground'
                }`}
              >
                <CheckCircle2 className="size-3.5 shrink-0" />
                <span className="truncate">Aplicar Filtros</span>
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={onResetFilters}
                title="Limpiar filtros"
                aria-label="Limpiar filtros"
                className="min-h-10 px-2.5 shrink-0 rounded-xl border-border bg-background text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <RotateCcw className="size-3.5" />
              </Button>
            </div>
          </div>
        </VStack>
      </form>
    </div>
  )
}
