// Anchored to REQ-DSH-002
import { Users, Activity, AlertTriangle, HeartPulse } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { HStack } from '@/components/ui/HStack'
import { VStack } from '@/components/ui/VStack'

export function DashboardKpiGrid({ kpis }) {
  const items = [
    {
      label: 'Alumnos Activos',
      value: kpis.alumnosActivosCount,
      sub: `de ${kpis.totalAlumnosCount} registrados`,
      icon: Users,
      tone: 'text-primary bg-primary/15',
    },
    {
      label: 'Sesiones (7 días)',
      value: kpis.sesionesSemanaCount,
      sub: 'entrenamientos registrados',
      icon: Activity,
      tone: 'text-emerald-700 dark:text-emerald-400 bg-emerald-500/15',
    },
    {
      label: 'Alertas Adherencia',
      value: kpis.alertasAdherenciaCount,
      sub: '> 7 días sin entrenar',
      icon: AlertTriangle,
      tone: kpis.alertasAdherenciaCount > 0 ? 'text-amber-700 dark:text-amber-400 bg-amber-500/15' : 'text-emerald-700 dark:text-emerald-400 bg-emerald-500/15',
    },
    {
      label: 'Alertas Médicas',
      value: kpis.alertasMedicasCount,
      sub: 'con observaciones activas',
      icon: HeartPulse,
      tone: kpis.alertasMedicasCount > 0 ? 'text-rose-700 dark:text-rose-400 bg-rose-500/15' : 'text-muted-foreground bg-secondary',
    },
  ]

  return (
    <div data-testid="dashboard-kpi-grid" className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      {items.map((item) => {
        const Icon = item.icon
        return (
          <Card key={item.label} className="border-border bg-card shadow-sm">
            <CardContent className="p-4">
              <HStack justify="between" align="start" className="gap-2">
                <VStack className="gap-0.5 min-w-0">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground truncate">
                    {item.label}
                  </span>
                  <span className="text-2xl font-black text-foreground">{item.value}</span>
                  <span className="text-[11px] text-muted-foreground truncate">{item.sub}</span>
                </VStack>
                <div className={`p-2 rounded-xl shrink-0 ${item.tone}`}>
                  <Icon className="size-4" />
                </div>
              </HStack>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}
