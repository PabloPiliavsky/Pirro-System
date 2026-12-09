// Anchored to REQ-IMG-004, REQ-IMG-005, REQ-IMG-006, REQ-IMG-007
import { describe, expect, test, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { EjercicioCard as CatalogEjercicioCard } from '@/features/ejercicios/components/EjercicioCard'
import { EjercicioCard as TrainingEjercicioCard } from '@/features/training/components/EjercicioCard'
import { CatalogoItemRow } from '@/features/rutinas/components/CatalogoItemRow'

const DEMO_IMG = 'https://example.com/press-plano.png'

describe('Feature 009 — Imágenes Demostrativas de Ejercicios (UI)', () => {
  test('REQ-IMG-005: EjercicioCard del catálogo muestra miniatura y abre lightbox al hacer clic', () => {
    const ejercicio = {
      id: 1,
      nombre: 'Press Plano con Mancuernas',
      grupo_muscular: 'Pectorales',
      requiere_equipamiento: false,
      estado: true,
      url_imagen: DEMO_IMG,
    }

    render(<CatalogEjercicioCard ejercicio={ejercicio} onEdit={vi.fn()} onDelete={vi.fn()} />)

    const thumbBtn = screen.getByRole('button', {
      name: /Ampliar imagen de Press Plano con Mancuernas/i,
    })
    expect(thumbBtn).toBeInTheDocument()

    fireEvent.click(thumbBtn)
    expect(
      screen.getByRole('dialog', { name: /Imagen demostrativa de Press Plano con Mancuernas/i })
    ).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /Cerrar imagen/i }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  test('REQ-IMG-006: CatalogoItemRow del constructor muestra miniatura si el ejercicio tiene url_imagen', () => {
    const ejercicio = {
      id: 2,
      nombre: 'Sentadilla Libre',
      grupo_muscular: 'Cuádriceps',
      requiere_equipamiento: false,
      url_imagen: DEMO_IMG,
    }

    render(
      <CatalogoItemRow
        ejercicio={ejercicio}
        gimnasio={null}
        ejerciciosDia={[]}
        onAgregar={vi.fn()}
      />
    )

    const img = screen.getByAltText('Sentadilla Libre')
    expect(img).toHaveAttribute('src', DEMO_IMG)
  })

  test('REQ-IMG-007: EjercicioCard de la planilla del alumno muestra imagen y abre modal de técnica', () => {
    const item = {
      id: 10,
      id_ejercicio: 1,
      orden: 1,
      series_objetivo: 3,
      repeticiones_objetivo: '10',
      notas_profesor: 'Controlar bajada',
      ejercicio: {
        id: 1,
        nombre: 'Press Plano',
        grupo_muscular: 'Pectorales',
        url_imagen: DEMO_IMG,
      },
    }

    render(
      <TrainingEjercicioCard item={item} draftSeries={[]} onOpenModal={vi.fn()} />
    )

    const zoomBtn = screen.getByRole('button', { name: /Ver técnica de Press Plano/i })
    fireEvent.click(zoomBtn)

    expect(
      screen.getByRole('dialog', { name: /Imagen demostrativa de Press Plano/i })
    ).toBeInTheDocument()
  })
})
