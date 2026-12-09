// Anchored to REQ-IMG-005, REQ-IMG-006, REQ-IMG-007
import { useEffect, useRef } from 'react'
import { X } from 'lucide-react'
import { HStack } from '@/components/ui/HStack'
import { VStack } from '@/components/ui/VStack'

export function EjercicioImageLightbox({ isOpen, src, title, subtitle, onClose }) {
  const closeBtnRef = useRef(null)
  const previousFocusRef = useRef(null)

  useEffect(() => {
    if (!isOpen) return
    previousFocusRef.current = document.activeElement
    closeBtnRef.current?.focus()

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      if (previousFocusRef.current && typeof previousFocusRef.current.focus === 'function') {
        previousFocusRef.current.focus()
      }
    }
  }, [isOpen, onClose])

  if (!isOpen || !src) return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Imagen demostrativa de ${title || 'ejercicio'}`}
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <VStack
        onClick={(e) => e.stopPropagation()}
        className="bg-card border border-border rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl"
      >
        <HStack justify="between" align="center" className="px-4 py-3 border-b border-border">
          <div className="min-w-0">
            <h4 className="text-sm font-bold text-foreground truncate">{title || 'Demostración'}</h4>
            {subtitle && <p className="text-[11px] text-muted-foreground truncate">{subtitle}</p>}
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Cerrar imagen"
            className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary transition cursor-pointer"
          >
            <X className="size-4" />
          </button>
        </HStack>

        <div className="bg-black/40 flex items-center justify-center max-h-[75vh] overflow-hidden">
          <img
            src={src}
            alt={title || 'Demostración de ejercicio'}
            className="max-h-[75vh] w-auto object-contain"
          />
        </div>
      </VStack>
    </div>
  )
}
