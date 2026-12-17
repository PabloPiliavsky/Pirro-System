// Anchored to REQ-DSH-004
import { Link } from 'react-router-dom'
import { HeartPulse, ArrowRight } from 'lucide-react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { HStack } from '@/components/ui/HStack'
import { VStack } from '@/components/ui/VStack'

export function MedicalAlertsCard({ alertas = [] }) {
  return (
    <Card data-testid="medical-alerts-card" className="border-border bg-card shadow-sm">
      <CardHeader className="pb-3">
        <HStack justify="between" align="center" className="gap-2">
          <CardTitle className="text-sm font-black flex items-center gap-2 text-foreground">
            <HeartPulse className="size-4 text-rose-700 dark:text-rose-400 shrink-0" />
            <span>Observaciones Médicas Activas</span>
          </CardTitle>
          <Link
            to="/profesor/alumnos"
            className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:underline"
          >
            Ver alumnos
            <ArrowRight className="size-3.5" />
          </Link>
        </HStack>
      </CardHeader>

      <CardContent className="pt-0">
        {alertas.length === 0 ? (
          <p className="text-xs text-muted-foreground">
            No hay observaciones médicas registradas en tus alumnos activos.
          </p>
        ) : (
          <VStack className="gap-2">
            {alertas.map((al) => (
              <div
                key={al.id_persona}
                className="rounded-xl border border-rose-500/25 bg-rose-500/5 px-3.5 py-2.5 space-y-0.5"
              >
                <HStack justify="between" align="center" className="gap-2">
                  <span className="text-xs font-bold text-foreground">{al.nombre_completo}</span>
                  {al.gimnasioNombre && (
                    <span className="text-[10px] text-muted-foreground">{al.gimnasioNombre}</span>
                  )}
                </HStack>
                <p className="text-xs text-muted-foreground leading-snug">{al.salud_enfermedades}</p>
              </div>
            ))}
          </VStack>
        )}
      </CardContent>
    </Card>
  )
}
