// Anchored to REQ-EJE-006, REQ-IMG-005
import { useState } from 'react'
import { ZoomIn } from 'lucide-react'
import { EjercicioCardTags } from './EjercicioCardTags'
import { EjercicioCardActions } from './EjercicioCardActions'
import { EjercicioImageLightbox } from './EjercicioImageLightbox'
import { HStack } from '@/components/ui/HStack'
import { VStack } from '@/components/ui/VStack'

const ESTADO_CONFIG = {
  activo: { label: 'Activo', style: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30' },
  inactivo: { label: 'Inactivo', style: 'bg-red-500/15 text-red-700 dark:text-red-400 border-red-500/30' },
}

export function EjercicioCard({ ejercicio, onEdit, onDelete }) {
  const [lightboxOpen, setLightboxOpen] = useState(false)
  const estadoBadge = ejercicio.estado ? ESTADO_CONFIG.activo : ESTADO_CONFIG.inactivo

  return (
    <VStack
      justify="between"
      className="bg-card border border-border rounded-xl p-5 hover:border-primary/40 transition shadow-sm"
    >
      <div>
        {ejercicio.url_imagen && (
          <button
            type="button"
            onClick={() => setLightboxOpen(true)}
            aria-label={`Ampliar imagen de ${ejercicio.nombre}`}
            className="group relative block w-full h-36 mb-3 rounded-lg overflow-hidden border border-border bg-background cursor-pointer"
          >
            <img
              src={ejercicio.url_imagen}
              alt={ejercicio.nombre}
              loading="lazy"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
            <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-md bg-background/80 px-2 py-0.5 text-[10px] font-semibold text-foreground border border-border">
              <ZoomIn className="size-3 text-primary" />
              Ampliar
            </span>
          </button>
        )}

        <HStack justify="between" align="start" className="gap-3 mb-2">
          <h3 className="text-lg font-bold text-foreground tracking-wide">{ejercicio.nombre}</h3>
          <span className={`px-2 py-0.5 text-xs font-semibold rounded-full border ${estadoBadge.style}`}>
            {estadoBadge.label}
          </span>
        </HStack>

        <EjercicioCardTags ejercicio={ejercicio} />

        {ejercicio.indicaciones && (
          <p className="text-xs text-muted-foreground mb-3 line-clamp-2 leading-relaxed">
            {ejercicio.indicaciones}
          </p>
        )}

        {ejercicio.url_video && (
          <a
            href={ejercicio.url_video}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs text-primary hover:text-primary-hover transition mb-3 font-medium"
          >
            <span>▶</span> Ver demostración
          </a>
        )}
      </div>

      <EjercicioCardActions
        ejercicio={ejercicio}
        onEdit={onEdit}
        onDelete={onDelete}
      />

      <EjercicioImageLightbox
        isOpen={lightboxOpen}
        src={ejercicio.url_imagen}
        title={ejercicio.nombre}
        subtitle={ejercicio.grupo_muscular}
        onClose={() => setLightboxOpen(false)}
      />
    </VStack>
  )
}
