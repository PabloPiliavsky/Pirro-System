# Tareas: Feature 010 — Temporizador de Descanso y Última Marca en Vivo

- [x] **T10.1** Crear `lastMarkUtils.js` (`extractLastMarksByEjercicio`, `formatLastMarkLabel`, `formatTimerSeconds`).
- [x] **T10.2** Crear hook `useRestTimer.js` (precisión por `Date.now()`, presets, personalizado, pausa/reanudar/±15s, persistencia `localStorage` y alerta vibración/sonido).
- [x] **T10.3** Crear componente `RestTimerFloatingBar.jsx` (píldora colapsable + controles activos + estado finalizado).
- [x] **T10.4** Integrar última marca en `features/training/components/EjercicioCard.jsx` y `SerieInputModal.jsx` (con botón "Cargar marca").
- [x] **T10.5** Integrar historial paralelo + temporizador en `PlanillaEntrenamientoPage.jsx`.
- [x] **T10.6** Escribir tests unitarios/UI (`TemporizadorYUltimaMarca.test.jsx`) y test en vivo en `entrenamiento.supabase.test.js`.
- [x] **T10.7** Ejecutar `/review`, `npm test`, `npm run test:supabase` y `npm run build`.
