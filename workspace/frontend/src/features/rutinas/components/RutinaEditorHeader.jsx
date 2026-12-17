// Anchored to REQ-RUT-003, REQ-RUT-008
import { HStack } from '@/components/ui/HStack'

export function RutinaEditorHeader({
  diaActivo,
  nombreRutina,
  setNombreRutina,
  onAbrirCatalogo,
  onAbrirPlantillas,
  onAbrirGuardarPlantilla,
  canGuardarPlantilla = false,
  onGuardar,
  loading = false,
  saving,
}) {
  const actionsDisabled = saving || loading
  return (
    <div className="flex flex-col gap-3.5 pb-4 border-b border-border">
      <div className="w-full">
        <label
          htmlFor="input-nombre-rutina"
          className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1.5"
        >
          Nombre / Enfoque del Día {diaActivo}
        </label>
        <input
          id="input-nombre-rutina"
          type="text"
          value={nombreRutina}
          onChange={(e) => setNombreRutina(e.target.value)}
          placeholder={`Ej. Torso - Fuerza (Día ${diaActivo})`}
          className="w-full bg-background border border-border rounded-xl px-4 py-2.5 text-base font-bold text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
        />
      </div>

      <HStack className="gap-2 w-full flex-wrap items-center justify-end">
        {onAbrirPlantillas && (
          <button
            type="button"
            disabled={actionsDisabled}
            onClick={onAbrirPlantillas}
            className="px-3.5 py-2 rounded-xl bg-secondary hover:bg-secondary disabled:opacity-40 text-amber-700 dark:text-amber-300 font-bold text-xs transition-all cursor-pointer active:scale-95 border border-border shadow-sm flex items-center gap-1.5"
          >
            <span>⭐</span> Plantillas
          </button>
        )}
        {onAbrirGuardarPlantilla && (
          <button
            type="button"
            disabled={!canGuardarPlantilla || actionsDisabled}
            onClick={onAbrirGuardarPlantilla}
            className="px-3.5 py-2 rounded-xl bg-secondary hover:bg-secondary disabled:opacity-40 text-foreground font-bold text-xs transition-all cursor-pointer active:scale-95 border border-border shadow-sm flex items-center gap-1.5"
          >
            <span>📌</span> Guardar Plantilla
          </button>
        )}
        <button
          type="button"
          disabled={actionsDisabled}
          onClick={onAbrirCatalogo}
          className="px-4 py-2 rounded-xl bg-secondary hover:bg-secondary disabled:opacity-40 text-foreground font-bold text-xs transition-all cursor-pointer active:scale-95 border border-border shadow-sm flex items-center gap-1.5"
        >
          <span>➕</span> Agregar Ejercicio
        </button>
        <button
          type="button"
          disabled={actionsDisabled}
          onClick={onGuardar}
          className="px-5 py-2 rounded-xl bg-primary hover:bg-primary/90 disabled:opacity-50 text-primary-foreground font-black text-xs transition-all cursor-pointer active:scale-95 shadow-md shadow-primary/20 flex items-center gap-1.5"
        >
          {saving ? (
            <div className="size-3.5 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" />
          ) : (
            <span>💾</span>
          )}
          <span>{saving ? 'Guardando...' : 'Guardar Día'}</span>
        </button>
      </HStack>
    </div>
  )
}

export default RutinaEditorHeader
