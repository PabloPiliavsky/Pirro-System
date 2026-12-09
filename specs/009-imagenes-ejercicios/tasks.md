# Tareas: Feature 009 — Imágenes Demostrativas en Ejercicios

- [x] **T09.1** Crear migración SQL `20261209000002_imagenes_ejercicios.sql` (`url_imagen`, bucket `ejercicios-imagenes` y políticas RLS de Storage).
- [x] **T09.2** Extender `ejerciciosValidator.js` con validación de `url_imagen` segura y `validateEjercicioImageFile(file)`.
- [x] **T09.3** Implementar `url_imagen` y `subirImagenEjercicio(file)` en `ejerciciosService.js`, `mockAdapter.js`, `mockAdapterMutations.js`, `supabaseAdapter.js` y `supabaseAdapterMutations.js`.
- [x] **T09.4** Crear componentes atómicos `EjercicioImageField.jsx` y `EjercicioImageLightbox.jsx`, e integrarlos en `useEjercicioForm.js` y `EjercicioFormModal.jsx`.
- [x] **T09.5** Mostrar miniaturas y vista ampliada en `features/ejercicios/components/EjercicioCard.jsx`, `CatalogoItemRow.jsx`, `RutinaEjercicioItem.jsx` y `features/training/components/EjercicioCard.jsx`.
- [x] **T09.6** Agregar pruebas unitarias/UI (Mock) y pruebas de integración en vivo (Supabase Storage + DB) en `gimnasiosEjercicios.supabase.test.js`.
- [x] **T09.7** Ejecutar `supabase db reset`, `npm run test:supabase`, `npm test` y `npm run build`.
