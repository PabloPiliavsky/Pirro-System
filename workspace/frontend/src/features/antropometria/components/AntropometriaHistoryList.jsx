// Anchored to REQ-ANT-005, REQ-ANT-006, REQ-ANT-007, REQ-ANT-009
import { Trash2 } from 'lucide-react'
import { formatVariacionPeso } from '../utils/antropometriaUtils'

export function AntropometriaHistoryList({
  medicionesDesc = [],
  showImc = true,
  canManage = false,
  onDelete,
}) {
  if (!medicionesDesc.length) return null

  return (
    <div className="overflow-x-auto rounded-xl border border-border bg-background/70">
      <table className="w-full text-left text-xs">
        <thead className="border-b border-border bg-card/80 text-muted-foreground uppercase tracking-wider">
          <tr>
            <th className="py-2 px-3 font-bold">Fecha</th>
            <th className="py-2 px-2.5 font-bold">Peso (kg)</th>
            <th className="py-2 px-2.5 font-bold">Altura (cm)</th>
            {showImc && <th className="py-2 px-2.5 font-bold">IMC</th>}
            <th className="py-2 px-2.5 font-bold">Variación</th>
            <th className="py-2 px-3 font-bold">Notas</th>
            {canManage && <th className="py-2 px-2 text-right font-bold">Acción</th>}
          </tr>
        </thead>
        <tbody className="divide-y divide-border/70">
          {medicionesDesc.map((m) => (
            <tr key={m.id} className="hover:bg-card/50 transition">
              <td className="py-2 px-3 font-mono font-semibold text-primary whitespace-nowrap">
                {m.fecha_label}
              </td>
              <td className="py-2 px-2.5 font-mono font-bold text-foreground">{m.peso_kg} kg</td>
              <td className="py-2 px-2.5 font-mono text-foreground/85">{m.altura_cm} cm</td>
              {showImc && (
                <td className="py-2 px-2.5 font-mono font-bold text-emerald-700 dark:text-emerald-400">
                  {m.imc ?? '—'}
                </td>
              )}
              <td className="py-2 px-2.5 font-mono text-foreground/85 whitespace-nowrap">
                {formatVariacionPeso(m.variacion_peso_kg)}
              </td>
              <td className="py-2 px-3 text-muted-foreground italic">{m.notas || '—'}</td>
              {canManage && (
                <td className="py-2 px-2 text-right">
                  <button
                    type="button"
                    aria-label={`Eliminar medición del ${m.fecha_label}`}
                    onClick={() => onDelete(m.id)}
                    className="rounded-lg p-1.5 text-muted-foreground hover:bg-red-500/15 hover:text-red-700 dark:text-red-400 transition cursor-pointer"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
