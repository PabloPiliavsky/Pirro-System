// Anchored to REQ-GYM-006
import { formatTime } from '../utils/formatTime'
import { GimnasioCardEquipment } from './GimnasioCardEquipment'
import { GimnasioCardActions } from './GimnasioCardActions'
import { HStack } from '@/components/ui/HStack'
import { VStack } from '@/components/ui/VStack'

const ESTADO_CONFIG = {
  activo: { label: 'Activo', style: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30' },
  inactivo: { label: 'Inactivo', style: 'bg-red-500/15 text-red-700 dark:text-red-400 border-red-500/30' },
}

export function GimnasioCard({ gimnasio, onEdit, onDelete, onReactivate }) {
  const apertura = formatTime(gimnasio.horario_apertura)
  const cierre = formatTime(gimnasio.horario_cierre)
  const estadoBadge = gimnasio.estado ? ESTADO_CONFIG.activo : ESTADO_CONFIG.inactivo

  return (
    <VStack
      justify="between"
      className="bg-card border border-border rounded-xl p-5 hover:border-primary/40 transition shadow-sm"
    >
      <div>
        <HStack justify="between" align="start" className="gap-3 mb-2">
          <h3 className="text-lg font-bold text-foreground tracking-wide">{gimnasio.nombre}</h3>
          <span className={`px-2 py-0.5 text-xs font-semibold rounded-full border ${estadoBadge.style}`}>
            {estadoBadge.label}
          </span>
        </HStack>

        <HStack className="text-sm text-muted-foreground mb-3 gap-1.5">
          <span>📍</span>
          <span>{gimnasio.direccion || 'Sin dirección registrada'}</span>
        </HStack>

        {(apertura || cierre) && (
          <HStack className="text-xs text-muted-foreground mb-4 gap-1.5">
            <span>⏰</span>
            <span>
              {apertura || '08:00'} - {cierre || '22:00'}
            </span>
          </HStack>
        )}

        <GimnasioCardEquipment equipamientos={gimnasio.equipamiento_disponible} />
      </div>

      <GimnasioCardActions
        gimnasio={gimnasio}
        onEdit={onEdit}
        onDelete={onDelete}
        onReactivate={onReactivate}
      />
    </VStack>
  )
}
