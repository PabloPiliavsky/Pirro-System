// Anchored to REQ-AUTH-010, REQ-DSH-001, REQ-DSH-002, REQ-DSH-003, REQ-DSH-004, REQ-DSH-005
import { Link } from 'react-router-dom'
import { useAuth } from '@/features/auth/context/AuthContext'
import { Button } from '@/components/ui/button'
import { FlaskConical, RefreshCw } from 'lucide-react'
import { HStack } from '@/components/ui/HStack'
import { VStack } from '@/components/ui/VStack'
import { ProfesorQuickCards } from '../components/ProfesorQuickCards'
import { useProfesorDashboard } from '@/features/dashboard/hooks/useProfesorDashboard'
import { DashboardKpiGrid } from '@/features/dashboard/components/DashboardKpiGrid'
import { AdherenciaAlertsCard } from '@/features/dashboard/components/AdherenciaAlertsCard'
import { MedicalAlertsCard } from '@/features/dashboard/components/MedicalAlertsCard'

export function ProfesorHome() {
  const { user } = useAuth()
  const { kpis, alertasAdherencia, alertasMedicas, hasLoaded, loading, error, reload } =
    useProfesorDashboard()

  const showMetrics = hasLoaded || !error

  return (
    <VStack className="gap-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-border">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-foreground">
            Panel de Control
          </h1>
          <p className="text-sm text-muted-foreground">
            Bienvenido, Prof. {user?.nombre} {user?.apellido}. Resumen operativo de Pirro-System.
          </p>
        </div>
        <HStack className="gap-2 flex-wrap">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={reload}
            disabled={loading}
            className="gap-2 cursor-pointer"
          >
            <RefreshCw className={`size-3.5 text-primary ${loading ? 'animate-spin' : ''}`} />
            <span>Actualizar</span>
          </Button>
          <Link to="/profesor/laboratorio">
            <Button variant="outline" size="sm" className="gap-2 cursor-pointer">
              <FlaskConical className="size-4 text-primary" />
              <span>Laboratorio & Diagnóstico</span>
            </Button>
          </Link>
        </HStack>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-700 dark:text-red-400 font-semibold"
        >
          {error}
        </div>
      )}

      {showMetrics && (
        <>
          <DashboardKpiGrid kpis={kpis} />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <AdherenciaAlertsCard alertas={alertasAdherencia} />
            <MedicalAlertsCard alertas={alertasMedicas} />
          </div>
        </>
      )}

      <ProfesorQuickCards alumnosActivosCount={hasLoaded ? kpis.alumnosActivosCount : null} />
    </VStack>
  )
}

export default ProfesorHome
