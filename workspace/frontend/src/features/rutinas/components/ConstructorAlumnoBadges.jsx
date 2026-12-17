// Anchored to REQ-RUT-008, REQ-RUT-010
import { HStack } from '@/components/ui/HStack'

export function ConstructorAlumnoBadges({ alumno, onAbrirFicha }) {
  if (!alumno) return null

  return (
    <HStack wrap className="gap-2.5 items-center shrink-0">
      <div className="flex items-center gap-1.5 bg-secondary/80 border border-border/60 px-3 py-1.5 rounded-lg text-xs font-semibold text-foreground">
        <span className="text-muted-foreground">Sede:</span>
        <span className="text-primary font-bold">
          {alumno.gimnasio?.nombre || 'Sin Sede Asignada'}
        </span>
      </div>

      <div className="bg-primary/10 border border-primary/20 px-3 py-1.5 rounded-lg text-xs font-bold text-primary">
        ⚡ {alumno.cantidad_dias_rutina} Días / Sem
      </div>

      {alumno.salud_enfermedades && (
        <span className="bg-amber-500/10 border border-amber-500/20 text-amber-700 dark:text-amber-400 px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5">
          <span>⚠️</span> Ficha médica
        </span>
      )}

      <button
        type="button"
        onClick={() => onAbrirFicha(alumno)}
        className="px-3.5 py-1.5 bg-secondary hover:bg-secondary text-foreground text-xs font-semibold rounded-lg transition-all cursor-pointer active:scale-95 border border-border shadow-sm flex items-center gap-1.5"
      >
        <span>📋</span> Ver Ficha Médica
      </button>
    </HStack>
  )
}

export default ConstructorAlumnoBadges
