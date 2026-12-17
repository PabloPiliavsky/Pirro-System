// Anchored to REQ-IMG-002, REQ-IMG-003, REQ-IMG-004
import { useState, useEffect } from 'react'
import { ImagePlus, Trash2, Upload } from 'lucide-react'
import { VStack } from '@/components/ui/VStack'
import { HStack } from '@/components/ui/HStack'

export function EjercicioImageField({
  urlImagen,
  onChangeUrl,
  onUploadFile,
  uploading,
  imageError,
}) {
  const [previewBroken, setPreviewBroken] = useState(false)

  useEffect(() => {
    setPreviewBroken(false)
  }, [urlImagen])

  const handleFileChange = (e) => {
    const file = e.target.files?.[0]
    if (file) onUploadFile(file)
    e.target.value = ''
  }

  return (
    <VStack className="gap-2">
      <label className="block text-xs font-semibold text-foreground/85 uppercase">
        Imagen demostrativa (Opcional)
      </label>

      {urlImagen ? (
        <div className="relative rounded-xl overflow-hidden border border-border bg-background">
          {previewBroken ? (
            <div className="p-4 text-center text-xs text-amber-700 dark:text-amber-400">
              No se pudo cargar la vista previa de esta URL. Verificá el enlace o subí otra imagen.
            </div>
          ) : (
            <img
              src={urlImagen}
              alt="Vista previa del ejercicio"
              onError={() => setPreviewBroken(true)}
              className="w-full max-h-44 object-cover"
            />
          )}
          <button
            type="button"
            onClick={() => onChangeUrl('')}
            aria-label="Quitar imagen"
            className="absolute top-2 right-2 inline-flex items-center gap-1 rounded-lg bg-background/85 hover:bg-red-600 text-foreground hover:text-white px-2.5 py-1 text-xs font-semibold border border-border transition cursor-pointer"
          >
            <Trash2 className="size-3.5" />
            Quitar
          </button>
        </div>
      ) : (
        <div className="flex items-center justify-center rounded-xl border border-dashed border-border bg-background/60 p-4 text-xs text-muted-foreground gap-2">
          <ImagePlus className="size-4 text-muted-foreground" />
          <span>Subí una imagen (JPG, PNG, WEBP, GIF ≤ 5 MB) o pegá un enlace</span>
        </div>
      )}

      <HStack align="center" className="gap-2">
        <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-secondary hover:bg-secondary text-foreground text-xs font-semibold border border-border cursor-pointer transition shrink-0">
          <Upload className="size-3.5 text-primary" />
          <span>{uploading ? 'Subiendo...' : 'Subir imagen'}</span>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            onChange={handleFileChange}
            disabled={uploading}
            className="sr-only"
            aria-label="Subir archivo de imagen"
          />
        </label>

        <input
          type="url"
          value={urlImagen.startsWith('data:image/') ? '' : urlImagen}
          onChange={(e) => onChangeUrl(e.target.value)}
          placeholder="https://... (o usá Subir imagen)"
          disabled={uploading}
          className="flex-1 min-w-0 bg-background border border-border rounded-lg px-3 py-2 text-foreground text-xs focus:outline-none focus:border-primary"
        />
      </HStack>

      {imageError && (
        <p role="alert" className="text-xs text-red-700 dark:text-red-400 font-medium">
          {imageError}
        </p>
      )}
    </VStack>
  )
}
