// Anchored to REQ-GYM-002
import { HStack } from '@/components/ui/HStack'

export function EquipamientoCheckboxList({
  equipamientoList = [],
  selectedEq = [],
  onToggleEq,
}) {
  return (
    <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto p-2 bg-background border border-border rounded-lg">
      {equipamientoList.map((eq) => {
        const checked = selectedEq.includes(eq.id)
        return (
          <label
            key={eq.id}
            className="flex items-center gap-2 text-xs text-foreground/85 p-1.5 rounded hover:bg-card cursor-pointer"
          >
            <input
              type="checkbox"
              checked={checked}
              onChange={() => onToggleEq(eq.id)}
              className="rounded bg-card border-border text-primary focus:ring-0 cursor-pointer"
            />
            <span>{eq.nombre}</span>
          </label>
        )
      })}
    </div>
  )
}
