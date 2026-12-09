# Plan Técnico: Feature 009 — Imágenes Demostrativas en Ejercicios

## 1. Base de Datos y Storage (Supabase)
- Nueva migración `workspace/supabase/migrations/20261209000002_imagenes_ejercicios.sql`:
  - `ALTER TABLE public.ejercicios ADD COLUMN IF NOT EXISTS url_imagen TEXT;`
  - Creación idempotente del bucket `ejercicios-imagenes` en `storage.buckets` (`public = true`, `file_size_limit = 5242880`, `allowed_mime_types`).
  - Políticas RLS en `storage.objects` para `bucket_id = 'ejercicios-imagenes'`:
    - `SELECT` público/autenticado.
    - `INSERT`, `UPDATE`, `DELETE` restringidos a `TO authenticated` con `(SELECT public.get_my_role()) = 'profesor'`.

## 2. Capa de Servicios y Paridad Dual
- `ejerciciosValidator.js`: agregar `validateEjercicioImageFile(file)` y validación de `url_imagen` en `validateEjercicioPayload(payload)`.
- `ejerciciosService.js`: exponer `uploadEjercicioImage(file)` delegando a `getProvider().subirImagenEjercicio(file)`.
- `mockAdapter.js` + `mockAdapterMutations.js`: persistir `url_imagen` en `saveEjercicioMock` e implementar `subirImagenEjercicio(file)` convirtiendo a Data URL (con fallback determinista en entorno JSDOM sin `FileReader`).
- `supabaseAdapter.js` + `supabaseAdapterMutations.js`: persistir `url_imagen` en `saveEjercicioSupabase` e implementar `subirImagenEjercicio(file)` contra `storage.from('ejercicios-imagenes')`.

## 3. UI Atómica y Reutilizable
- `EjercicioImageField.jsx`: selector de archivo + campo URL + vista previa + botón quitar imagen + feedback de carga/error.
- `EjercicioImageLightbox.jsx`: modal accesible para ampliar la imagen demostrativa en catálogo y planilla del alumno.
- Integración en `useEjercicioForm.js`, `EjercicioFormModal.jsx`, `features/ejercicios/components/EjercicioCard.jsx`, `CatalogoItemRow.jsx`, `RutinaEjercicioItem.jsx` y `features/training/components/EjercicioCard.jsx`.

## 4. Validación y Pruebas
- Tests unitarios y de UI en modo Mock (`ejerciciosService.test.js`, `EjerciciosPage.test.jsx`, `PlanillaEntrenamientoPage.test.jsx`).
- Tests de integración contra Supabase Docker real (`gimnasiosEjercicios.supabase.test.js`) probando `url_imagen` y subida real al bucket `ejercicios-imagenes`.
- Ejecución de `supabase db reset`, `npm run test:supabase`, `npm test` y `npm run build`.
