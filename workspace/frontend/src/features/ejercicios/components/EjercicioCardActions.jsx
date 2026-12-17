// Anchored to REQ-EJE-006
import { HStack } from '@/components/ui/HStack'

export function EjercicioCardActions({ ejercicio, onEdit, onDelete }) {
  return (
    <HStack justify="end" className="gap-2 pt-3 border-t border-border/80 mt-2">
      <button
        onClick={() => onEdit(ejercicio)}
        className="px-3 py-1.5 text-xs font-medium text-foreground/85 hover:text-foreground bg-secondary hover:bg-secondary rounded-lg transition cursor-pointer"
      >
        Editar
      </button>
      {ejercicio.estado && (
        <button
          onClick={() => onDelete(ejercicio.id)}
          className="px-3 py-1.5 text-xs font-medium text-red-700 dark:text-red-400 hover:text-red-300 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 rounded-lg transition cursor-pointer"
        >
          Dar de baja
        </button>
      )}
    </HStack>
  )
}
