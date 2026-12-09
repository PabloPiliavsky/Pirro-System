// Anchored to REQ-TRN-001, REQ-TRN-003, REQ-TRN-010, REQ-TRN-012, REQ-IMG-007, REQ-TMR-005
import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { HStack } from '@/components/ui/HStack'
import { VStack } from '@/components/ui/VStack'
import { SerieCellButton } from './SerieCellButton'
import { EjercicioImageLightbox } from '@/features/ejercicios/components/EjercicioImageLightbox'
import { formatLastMarkLabel } from '../utils/lastMarkUtils'
import { FileText, ZoomIn, History } from 'lucide-react'

export function EjercicioCard({ item, draftSeries, lastMark = null, onOpenModal }) {
  const [lightboxOpen, setLightboxOpen] = useState(false)
  const seriesIndices = Array.from({ length: item.series_objetivo }, (_, i) => i + 1)
  const imagenUrl = item.ejercicio?.url_imagen || null

  return (
    <Card className="border-border bg-card shadow-sm">
      <CardHeader className="p-4 pb-2">
        <HStack justify="between" align="start" className="gap-2">
          <HStack align="center" className="gap-2">
            <span className="flex size-6 items-center justify-center rounded-full bg-primary/20 text-xs font-black text-primary">
              #{item.orden}
            </span>
            <CardTitle className="text-sm font-bold text-foreground">
              {item.ejercicio?.nombre || 'Ejercicio'}
            </CardTitle>
          </HStack>
          <Badge variant="outline" className="text-[10px] uppercase font-semibold">
            {item.ejercicio?.grupo_muscular || 'General'}
          </Badge>
        </HStack>
      </CardHeader>

      <CardContent className="p-4 pt-1">
        <VStack className="gap-3">
          {imagenUrl && (
            <button
              type="button"
              onClick={() => setLightboxOpen(true)}
              aria-label={`Ver técnica de ${item.ejercicio?.nombre || 'ejercicio'}`}
              className="group relative block w-full h-36 rounded-xl overflow-hidden border border-border bg-secondary/40 cursor-pointer"
            >
              <img
                src={imagenUrl}
                alt={item.ejercicio?.nombre || 'Demostración de ejercicio'}
                loading="lazy"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-lg bg-black/75 px-2.5 py-1 text-[11px] font-semibold text-white">
                <ZoomIn className="size-3.5 text-primary" />
                Ver técnica
              </span>
            </button>
          )}

          {lastMark && (
            <div
              data-testid="ejercicio-last-mark"
              className="inline-flex items-center gap-1.5 self-start rounded-lg bg-primary/10 border border-primary/25 px-2.5 py-1 text-[11px] font-semibold text-primary"
            >
              <History className="size-3.5 shrink-0" />
              <span>Última vez: {formatLastMarkLabel(lastMark)}</span>
            </div>
          )}

          {item.notas_profesor && (
            <div className="rounded-lg bg-muted/40 p-2.5 text-xs text-muted-foreground border border-border/50">
              <HStack align="start" className="gap-1.5">
                <FileText className="size-3.5 text-primary shrink-0 mt-0.5" />
                <span className="leading-snug">{item.notas_profesor}</span>
              </HStack>
            </div>
          )}

          <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
            {seriesIndices.map((num) => {
              const completed = draftSeries.find(
                (s) =>
                  Number(s.idEjercicio) === Number(item.id_ejercicio) &&
                  Number(s.numeroSerie) === Number(num)
              )
              return (
                <SerieCellButton
                  key={num}
                  numeroSerie={num}
                  repeticionesObjetivo={item.repeticiones_objetivo}
                  completedSerie={completed}
                  onSelect={(serieNum) => onOpenModal(item, serieNum)}
                />
              )
            })}
          </div>
        </VStack>
      </CardContent>

      <EjercicioImageLightbox
        isOpen={lightboxOpen}
        src={imagenUrl}
        title={item.ejercicio?.nombre || 'Ejercicio'}
        subtitle={item.ejercicio?.grupo_muscular}
        onClose={() => setLightboxOpen(false)}
      />
    </Card>
  )
}
