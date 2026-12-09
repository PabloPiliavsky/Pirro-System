// Anchored to REQ-AUTH-006, REQ-AUTH-007, REQ-AUTH-008, REQ-AUTH-009, REQ-AUTH-010, REQ-AUTH-011
import { lazy, Suspense } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from '@/features/auth/context/AuthContext'
import { ProtectedRoute } from './routes/ProtectedRoute'
import { LoginPage } from '@/features/auth/components/LoginPage'
import { UnauthorizedPage } from '@/features/auth/pages/UnauthorizedPage'
import { ProfesorLayout } from './layouts/ProfesorLayout'
import { AlumnoLayout } from './layouts/AlumnoLayout'
import { VStack } from '@/components/ui/VStack'

const ProfesorHome = lazy(() =>
  import('@/features/auth/pages/ProfesorHome').then((m) => ({ default: m.ProfesorHome }))
)
const GimnasiosPage = lazy(() =>
  import('@/features/gimnasios/components/GimnasiosPage').then((m) => ({ default: m.GimnasiosPage }))
)
const EjerciciosPage = lazy(() =>
  import('@/features/ejercicios/components/EjerciciosPage').then((m) => ({ default: m.EjerciciosPage }))
)
const AlumnosPage = lazy(() =>
  import('@/features/alumnos/components/AlumnosPage').then((m) => ({ default: m.AlumnosPage }))
)
const AlumnoPerfilPage = lazy(() =>
  import('@/features/alumnos/components/AlumnoPerfilPage').then((m) => ({ default: m.AlumnoPerfilPage }))
)
const ConstructorRutinasPage = lazy(() =>
  import('@/features/rutinas/components/ConstructorRutinasPage').then((m) => ({
    default: m.ConstructorRutinasPage,
  }))
)
const ProgresoExcelPage = lazy(() =>
  import('@/features/progreso-excel/components/ProgresoExcelPage').then((m) => ({
    default: m.ProgresoExcelPage,
  }))
)
const PlanillaEntrenamientoPage = lazy(() =>
  import('@/features/training/components/PlanillaEntrenamientoPage').then((m) => ({
    default: m.PlanillaEntrenamientoPage,
  }))
)
const HistorialEntrenamientosPage = lazy(() =>
  import('@/features/training/components/HistorialEntrenamientosPage').then((m) => ({
    default: m.HistorialEntrenamientosPage,
  }))
)
const FoundationDashboard = lazy(() =>
  import('@/features/foundation/components/FoundationDashboard').then((m) => ({
    default: m.FoundationDashboard,
  }))
)

function RouteFallback() {
  return (
    <VStack justify="center" align="center" className="min-h-[50vh] bg-background text-foreground">
      <VStack align="center" className="gap-3">
        <div className="size-7 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        <span className="text-xs font-medium text-muted-foreground tracking-wide">
          Cargando vista...
        </span>
      </VStack>
    </VStack>
  )
}

export function AppRoutes({ theme, onToggleTheme, refreshToken }) {
  const { role, isAuthenticated, isLoading } = useAuth()

  if (isLoading) {
    return (
      <VStack justify="center" align="center" className="min-h-screen bg-background text-foreground">
        <VStack align="center" className="gap-3">
          <div className="size-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          <span className="text-sm font-medium text-muted-foreground tracking-wide">
            Cargando aplicación...
          </span>
        </VStack>
      </VStack>
    )
  }

  return (
    <Suspense fallback={<RouteFallback />}>
      <Routes>
      <Route path="/login" element={<LoginPage theme={theme} onToggleTheme={onToggleTheme} />} />
      <Route path="/unauthorized" element={<UnauthorizedPage />} />

      {/* Rutas Protegidas del Profesor */}
      <Route
        path="/profesor"
        element={
          <ProtectedRoute allowedRoles={['profesor']}>
            <ProfesorLayout theme={theme} onToggleTheme={onToggleTheme} />
          </ProtectedRoute>
        }
      >
        <Route index element={<ProfesorHome />} />
        <Route path="alumnos" element={<AlumnosPage />} />
        <Route path="gimnasios" element={<GimnasiosPage />} />
        <Route path="ejercicios" element={<EjerciciosPage />} />
        <Route path="rutinas" element={<ConstructorRutinasPage />} />
        <Route path="progreso" element={<ProgresoExcelPage />} />
        <Route
          path="laboratorio"
          element={
            <FoundationDashboard theme={theme} onToggleTheme={onToggleTheme} refreshToken={refreshToken} />
          }
        />
      </Route>

      {/* Rutas Protegidas del Alumno */}
      <Route
        path="/alumno"
        element={
          <ProtectedRoute allowedRoles={['alumno']}>
            <AlumnoLayout theme={theme} onToggleTheme={onToggleTheme} />
          </ProtectedRoute>
        }
      >
        <Route index element={<PlanillaEntrenamientoPage />} />
        <Route path="rutinas" element={<PlanillaEntrenamientoPage />} />
        <Route path="historial" element={<HistorialEntrenamientosPage />} />
        <Route path="perfil" element={<AlumnoPerfilPage />} />
      </Route>

      {/* Redirección por defecto */}
      <Route
        path="*"
        element={
          <Navigate
            to={!isAuthenticated ? '/login' : role === 'profesor' ? '/profesor' : '/alumno'}
            replace
          />
        }
      />
      </Routes>
    </Suspense>
  )
}

export default AppRoutes
