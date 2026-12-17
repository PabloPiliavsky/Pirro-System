// Anchored to REQ-DSH-003
import { Link } from 'react-router-dom'
import { AlertTriangle, MessageCircle, TrendingUp, CheckCircle2 } from 'lucide-react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { HStack } from '@/components/ui/HStack'
import { VStack } from '@/components/ui/VStack'
import { formatearWhatsAppLink } from '@/features/alumnos/utils/formatearWhatsAppLink'

export function AdherenciaAlertsCard({ alertas = [] }) {
  return (
    <Card data-testid="adherencia-alerts-card" className="border-border bg-card shadow-sm">
      <CardHeader className="pb-3">
        <HStack justify="between" align="center" className="gap-2">
          <CardTitle className="text-sm font-black flex items-center gap-2 text-foreground">
            <AlertTriangle className="size-4 text-amber-700 dark:text-amber-400 shrink-0" />
            <span>Alertas de Adherencia (+7 días sin entrenar)</span>
          </CardTitle>
          <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-400 border border-amber-500/30">
            {alertas.length}
          </span>
        </HStack>
      </CardHeader>

      <CardContent className="pt-0">
        {alertas.length === 0 ? (
          <HStack align="center" className="gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-700 dark:text-emerald-400 font-semibold">
            <CheckCircle2 className="size-4 shrink-0" />
            <span>¡Excelente! Todos tus alumnos activos entrenaron en los últimos 7 días.</span>
          </HStack>
        ) : (
          <VStack className="gap-2">
            {alertas.map((al) => {
              const waUrl = al.telefono ? formatearWhatsAppLink(al.telefono) : null
              return (
                <div
                  key={al.id_persona}
                  className="rounded-xl border border-border bg-secondary/30 px-3.5 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <HStack align="center" className="gap-2 flex-wrap">
                      <span className="text-sm font-bold text-foreground truncate">
                        {al.nombre_completo}
                      </span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-500/15 text-amber-700 dark:text-amber-400 border border-amber-500/30">
                        {al.diasSinEntrenar === null
                          ? 'Sin sesiones registradas'
                          : `Hace ${al.diasSinEntrenar} días`}
                      </span>
                    </HStack>
                    <p className="text-[11px] text-muted-foreground truncate">
                      {al.gimnasioNombre || 'Sin sede asignada'}
                      {al.ultimaFecha ? ` · Última sesión: ${al.ultimaFecha}` : ''}
                    </p>
                  </div>

                  <HStack className="gap-1.5 shrink-0">
                    {waUrl && (
                      <a
                        href={waUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30 text-[11px] font-bold transition"
                      >
                        <MessageCircle className="size-3.5" />
                        WhatsApp
                      </a>
                    )}
                    <Link
                      to="/profesor/progreso"
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-secondary hover:bg-secondary/80 text-foreground border border-border text-[11px] font-bold transition"
                    >
                      <TrendingUp className="size-3.5 text-primary" />
                      Seguimiento
                    </Link>
                  </HStack>
                </div>
              )
            })}
          </VStack>
        )}
      </CardContent>
    </Card>
  )
}
