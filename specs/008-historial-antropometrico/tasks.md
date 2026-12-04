# Desglose de Tareas Atómicas: 008 — Historial y Evolución Antropométrica

- [x] **T-008-01**: Crear rama `feature/008-historial-antropometrico` desde `007`, actualizar `specs/roadmap.md` con Feature 009 y redactar `spec.md`, `plan.md` y `tasks.md`.
- [x] **T-008-02**: Instalar `recharts` en `workspace/frontend` y crear la migración SQL `20261204000001_historial_antropometrico.sql` (tabla, índice, RLS, trigger de sincronización y backfill inicial).
- [x] **T-008-03**: Implementar validador compartido (`antropometriaValidator.js`), paridad dual en `mockAdapter.js`, `mockSeedData.js`, `supabaseAdapter.js`, `antropometriaService.js` y ampliar `progresoService.js`.
- [x] **T-008-04**: Implementar utilidades (`antropometriaUtils.js`), hook (`useAntropometria.js`) y componentes visuales con Recharts (`AntropometriaChart.jsx`, `AntropometriaForm.jsx`, `AntropometriaHistoryList.jsx`, `AntropometriaPanel.jsx`).
- [x] **T-008-05**: Integrar `AntropometriaPanel` en `FichaMedicaModal.jsx`, `ProgresoExcelPage.jsx` y `AlumnoPerfilPage.jsx` (respetando `mostrar_imc`).
- [x] **T-008-06**: Incorporar la Hoja 4 (`Historial Antropométrico`) al generador `.xlsx` (`excelColumnsConfig.js`, `excelRowProjectors.js`, `excelBuilder.js`, `ExcelExportModal.jsx`).
- [x] **T-008-07**: Aplicar migración en Docker/Supabase, escribir y correr tests unitarios/UI (`antropometria.test.jsx`) y tests Supabase (`antropometria.supabase.test.js`), validar `npm run build` y elaborar evaluación integral de la app.
