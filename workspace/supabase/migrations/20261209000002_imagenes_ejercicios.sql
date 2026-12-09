-- =============================================================================
-- PIRRO-SYSTEM — MIGRACIÓN 008: IMÁGENES DEMOSTRATIVAS EN EJERCICIOS Y STORAGE
-- Anchored to REQ-IMG-001
-- =============================================================================

-- 1. Columna opcional url_imagen en public.ejercicios con validación de esquema seguro
ALTER TABLE public.ejercicios
  ADD COLUMN IF NOT EXISTS url_imagen TEXT;

ALTER TABLE public.ejercicios
  DROP CONSTRAINT IF EXISTS ejercicios_url_imagen_protocol_check;

ALTER TABLE public.ejercicios
  ADD CONSTRAINT ejercicios_url_imagen_protocol_check
  CHECK (url_imagen IS NULL OR url_imagen ~* '^https?://');

-- 2. Bucket público en Supabase Storage para imágenes demostrativas de ejercicios
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'ejercicios-imagenes',
  'ejercicios-imagenes',
  true,
  5242880,
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
ON CONFLICT (id) DO UPDATE
SET public = EXCLUDED.public,
    file_size_limit = EXCLUDED.file_size_limit,
    allowed_mime_types = EXCLUDED.allowed_mime_types;

-- 3. Políticas RLS en storage.objects (lectura pública, escritura exclusiva de profesor en su carpeta UID)
-- Nota: Storage upsert requiere SELECT + INSERT + UPDATE
DROP POLICY IF EXISTS ejercicios_imagenes_public_read ON storage.objects;
DROP POLICY IF EXISTS ejercicios_imagenes_profesor_insert ON storage.objects;
DROP POLICY IF EXISTS ejercicios_imagenes_profesor_update ON storage.objects;
DROP POLICY IF EXISTS ejercicios_imagenes_profesor_delete ON storage.objects;

CREATE POLICY ejercicios_imagenes_public_read
  ON storage.objects
  FOR SELECT TO public
  USING (bucket_id = 'ejercicios-imagenes');

CREATE POLICY ejercicios_imagenes_profesor_insert
  ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'ejercicios-imagenes'
    AND (SELECT public.get_my_role()) = 'profesor'
    AND (storage.foldername(name))[1] = (SELECT auth.uid())::text
  );

CREATE POLICY ejercicios_imagenes_profesor_update
  ON storage.objects
  FOR UPDATE TO authenticated
  USING (
    bucket_id = 'ejercicios-imagenes'
    AND (SELECT public.get_my_role()) = 'profesor'
    AND (storage.foldername(name))[1] = (SELECT auth.uid())::text
  )
  WITH CHECK (
    bucket_id = 'ejercicios-imagenes'
    AND (SELECT public.get_my_role()) = 'profesor'
    AND (storage.foldername(name))[1] = (SELECT auth.uid())::text
  );

CREATE POLICY ejercicios_imagenes_profesor_delete
  ON storage.objects
  FOR DELETE TO authenticated
  USING (
    bucket_id = 'ejercicios-imagenes'
    AND (SELECT public.get_my_role()) = 'profesor'
    AND (storage.foldername(name))[1] = (SELECT auth.uid())::text
  );
