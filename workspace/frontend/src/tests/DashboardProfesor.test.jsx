// =============================================================================
// PIRRO-SYSTEM — TESTS UNITARIOS Y UI: FEATURE 012 DASHBOARD DEL PROFESOR
// Anchored to REQ-DSH-001 through REQ-DSH-005
// =============================================================================
import { describe, expect, test } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { AuthContext } from '@/features/auth/context/AuthContext'
import { ProfesorHome } from '@/features/auth/pages/ProfesorHome'
import {
  buildProfesorDashboardMetrics,
  INACTIVITY_ALERT_DAYS,
} from '@/features/dashboard/utils/dashboardMetrics'

describe('Feature 012: Motor puro buildProfesorDashboardMetrics', () => {
  test('REQ-DSH-001..004: Calcula KPIs, alertas de inactividad (>7 días y sin sesiones) y alertas médicas', () => {
    const referenceDate = new Date('2026-10-15T12:00:00')
    const alumnos = [
      {
        id_persona: 1,
        nombre_completo: 'Alumno Activo',
        estado: true,
        telefono: '+54 9 11 1111-1111',
        gimnasioNombre: 'Sede Centro',
        salud_enfermedades: '',
      },
      {
        id_persona: 2,
        nombre_completo: 'Alumno Inactivo',
        estado: true,
        telefono: '+54 9 11 2222-2222',
        gimnasioNombre: 'Sede Centro',
        salud_enfermedades: 'Tendinitis de hombro',
      },
      {
        id_persona: 3,
        nombre_completo: 'Alumno Sin Sesiones',
        estado: true,
        telefono: '',
        gimnasioNombre: 'Sede Norte',
        salud_enfermedades: 'Lumbalgia crónica',
      },
      {
        id_persona: 4,
        nombre_completo: 'Alumno Dado de Baja',
        estado: false,
        telefono: '',
        gimnasioNombre: 'Sede Centro',
        salud_enfermedades: 'Rodilla operada',
      },
    ]

    const registros = [
      // Alumno 1: 2 sesiones esta semana (dentro de los últimos 7 días)
      { id_registro: 1, id_alumno: 1, fecha_realizacion: '2026-10-14' },
      { id_registro: 2, id_alumno: 1, fecha_realizacion: '2026-10-11' },
      // Alumno 2: última sesión hace 10 días (> INACTIVITY_ALERT_DAYS)
      { id_registro: 3, id_alumno: 2, fecha_realizacion: '2026-10-05' },
    ]

    const metrics = buildProfesorDashboardMetrics({ alumnos, registros, referenceDate })

    expect(INACTIVITY_ALERT_DAYS).toBe(7)
    expect(metrics.kpis.alumnosActivosCount).toBe(3)
    expect(metrics.kpis.totalAlumnosCount).toBe(4)
    expect(metrics.kpis.sesionesSemanaCount).toBe(2)
    expect(metrics.kpis.alertasAdherenciaCount).toBe(2)
    expect(metrics.kpis.alertasMedicasCount).toBe(2)

    // Alertas de adherencia: Alumno Sin Sesiones primero (null), luego Alumno Inactivo (10 días)
    expect(metrics.alertasAdherencia).toHaveLength(2)
    expect(metrics.alertasAdherencia[0].id_persona).toBe(3)
    expect(metrics.alertasAdherencia[0].diasSinEntrenar).toBeNull()
    expect(metrics.alertasAdherencia[1].id_persona).toBe(2)
    expect(metrics.alertasAdherencia[1].diasSinEntrenar).toBe(10)

    // Alertas médicas: solo alumnos activos con salud_enfermedades no vacías
    expect(metrics.alertasMedicas).toHaveLength(2)
    expect(metrics.alertasMedicas.map((a) => a.id_persona)).toEqual([2, 3])
  })
})

describe('Feature 012: ProfesorHome UI con KPIs y Alertas', () => {
  const profesorUser = {
    id_usuario: 1,
    email: 'leandro@pirrosystem.com',
    rol: 'profesor',
    nombre: 'Leandro',
    apellido: 'Pirro',
  }

  test('REQ-DSH-001..005: Renderiza KPIs, alertas de adherencia, alertas médicas y permite refrescar', async () => {
    const user = userEvent.setup()

    render(
      <MemoryRouter>
        <AuthContext value={{ user: profesorUser, logout: () => {} }}>
          <ProfesorHome />
        </AuthContext>
      </MemoryRouter>
    )

    await waitFor(() => {
      expect(screen.getByTestId('dashboard-kpi-grid')).toBeInTheDocument()
    })

    expect(screen.getByText('Alumnos Activos')).toBeInTheDocument()
    expect(screen.getByText('Sesiones (7 días)')).toBeInTheDocument()
    expect(screen.getByText('Alertas Adherencia')).toBeInTheDocument()
    expect(screen.getByText('Alertas Médicas')).toBeInTheDocument()

    expect(screen.getByTestId('adherencia-alerts-card')).toBeInTheDocument()
    expect(screen.getByTestId('medical-alerts-card')).toBeInTheDocument()

    const refreshBtn = screen.getByRole('button', { name: /actualizar/i })
    await user.click(refreshBtn)

    await waitFor(() => {
      expect(screen.getByTestId('dashboard-kpi-grid')).toBeInTheDocument()
    })
  })
})
