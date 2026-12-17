// Anchored to REQ-EJE-002
import { HStack } from '@/components/ui/HStack'

export function EjercicioModalHeader({ isEditing, onClose }) {
  return (
    <HStack justify="between" className="pb-4 border-b border-border">
      <h2 className="text-xl font-bold text-foreground">
        {isEditing ? 'Editar Ejercicio' : 'Nuevo Ejercicio'}
      </h2>
      <button
        onClick={onClose}
        className="text-muted-foreground hover:text-foreground p-1 transition cursor-pointer"
      >
        ✕
      </button>
    </HStack>
  )
}
