// Anchored to REQ-GYM-002
import { HStack } from '@/components/ui/HStack'

export function GimnasioModalHeader({ isEditing, onClose }) {
  return (
    <HStack justify="between" className="pb-4 border-b border-border">
      <h2 className="text-xl font-bold text-foreground">
        {isEditing ? 'Editar Sede' : 'Nueva Sede'}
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
