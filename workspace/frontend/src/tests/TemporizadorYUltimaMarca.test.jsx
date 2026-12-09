// Anchored to REQ-TMR-001, REQ-TMR-002, REQ-TMR-003, REQ-TMR-004, REQ-TMR-005, REQ-TMR-006
import { describe, expect, test, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, fireEvent, act } from '@testing-library/react'
import { renderHook } from '@testing-library/react'
import {
  extractLastMarksByEjercicio,
  getLastMarkForSerie,
  formatLastMarkLabel,
  formatTimerSeconds,
} from '@/features/training/utils/lastMarkUtils'
import { useRestTimer } from '@/features/training/hooks/useRestTimer'
import { AuthContext } from '@/features/auth/context/AuthContext'
import { PlanillaEntrenamientoPage } from '@/features/training/components/PlanillaEntrenamientoPage'
import { mockAdapter } from '@/services/adapters/mockAdapter'

describe('Feature 010 — Utilidades de Última Marca y Temporizador', () => {
  test('REQ-TMR-005 & REQ-TMR-006: extrae última marca más reciente por ejercicio y por número de serie', () => {
    const historial = [
      {
        id: 1,
        fecha_realizacion: '2026-10-01',
        series: [
          { id_ejercicio: 1, numero_serie: 1, repeticiones_realizadas: 10, peso_utilizado: 25 },
        ],
      },
      {
        id: 2,
        fecha_realizacion: '2026-10-08',
        series: [
          { id_ejercicio: 1, numero_serie: 1, repeticiones_realizadas: 10, peso_utilizado: 30 },
          { id_ejercicio: 1, numero_serie: 2, repeticiones_realizadas: 9, peso_utilizado: 32.5 },
        ],
      },
    ]

    const map = extractLastMarksByEjercicio(historial)
    expect(map[1]).toBeDefined()
    expect(formatLastMarkLabel(map[1])).toBe('9r × 32.5kg')

    const serie1 = getLastMarkForSerie(map[1], 1)
    expect(formatLastMarkLabel(serie1)).toBe('10r × 30kg')

    expect(formatTimerSeconds(90)).toBe('01:30')
    expect(formatTimerSeconds(5)).toBe('00:05')
  })

  describe('useRestTimer (fake timers)', () => {
    beforeEach(() => {
      vi.useFakeTimers()
      localStorage.clear()
    })

    afterEach(() => {
      vi.useRealTimers()
    })

    test('REQ-TMR-001, REQ-TMR-002, REQ-TMR-004: inicia, ajusta ±15s, pausa, reanuda y finaliza en 00:00', () => {
      const { result } = renderHook(() => useRestTimer())

      expect(result.current.status).toBe('idle')
      expect(result.current.defaultDuration).toBe(90)

      act(() => {
        result.current.start(30)
      })
      expect(result.current.status).toBe('running')
      expect(result.current.remainingSeconds).toBe(30)

      act(() => {
        vi.advanceTimersByTime(10000)
      })
      expect(result.current.remainingSeconds).toBe(20)

      act(() => {
        result.current.pause()
      })
      expect(result.current.status).toBe('paused')

      act(() => {
        result.current.addSeconds(-15)
      })
      expect(result.current.remainingSeconds).toBe(5)

      act(() => {
        result.current.resume()
        vi.advanceTimersByTime(5500)
      })
      expect(result.current.status).toBe('finished')
      expect(result.current.remainingSeconds).toBe(0)
    })
  })
})

describe('Feature 010 — Integración UI en PlanillaEntrenamientoPage', () => {
  const mockAuthValue = {
    user: { id_persona: 2, rol: 'alumno', nombre: 'Martín', apellido: 'Gómez' },
    role: 'alumno',
    isAuthenticated: true,
    isLoading: false,
  }

  beforeEach(async () => {
    localStorage.clear()
    await mockAdapter.resetMockDatabase()
  })

  test('REQ-TMR-003, REQ-TMR-005, REQ-TMR-006: muestra Última vez, carga marca en modal y auto-inicia el temporizador al confirmar', async () => {
    render(
      <AuthContext value={mockAuthValue}>
        <PlanillaEntrenamientoPage />
      </AuthContext>
    )

    // Verifica que aparece el badge de última marca del historial semilla
    const badges = await screen.findAllByTestId('ejercicio-last-mark')
    expect(badges.length).toBeGreaterThan(0)
    expect(badges[0]).toHaveTextContent(/Última vez:/i)

    // Abre modal de Serie 1 del primer ejercicio
    const serieButtons = screen.getAllByRole('button', { name: /S1/i })
    fireEvent.click(serieButtons[0])

    // Botón Cargar marca dentro del modal
    const loadMarkBtn = await screen.findByRole('button', { name: /Cargar marca/i })
    fireEvent.click(loadMarkBtn)

    // Confirmar serie debe auto-iniciar el temporizador de descanso
    fireEvent.click(screen.getByRole('button', { name: /Confirmar/i }))
    expect(screen.getByRole('button', { name: /Pausar/i })).toBeInTheDocument()
  })
})
