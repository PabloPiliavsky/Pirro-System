# Tareas: Feature 011 — Plantillas de Rutinas Favoritas y Clonación

- [x] **T11.1** Crear migración SQL `20261216000001_plantillas_rutinas.sql` (tablas, índices, RLS profesor-only y RPC atómica `guardar_plantilla_rutina`) y semillas en `seed.sql`.
- [x] **T11.2** Implementar `plantillasValidator.js`, `plantillasService.js`, `mockPlantillasAdapter.js`, `supabasePlantillasAdapter.js` y conectar en `mockAdapter.js` y `supabaseAdapter.js`.
- [x] **T11.3** Agregar `aplicarRutinaAlDia` en `useConstructorRutinas.js` y crear `PlantillasRutinaModal.jsx` + `GuardarPlantillaModal.jsx`.
- [x] **T11.4** Integrar botones "Plantillas" y "Guardar Plantilla" en `RutinaEditorHeader.jsx`, `RutinaEditorPanel.jsx` y `ConstructorRutinasPage.jsx`.
- [x] **T11.5** Escribir tests unitarios/UI (`PlantillasRutinas.test.jsx`) y tests en vivo en `rutinasService.supabase.test.js` (incluyendo bloqueo RLS para alumnos).
- [x] **T11.6** Ejecutar `/review`, `supabase db reset`, `npm test`, `npm run test:supabase` y `npm run build`.
