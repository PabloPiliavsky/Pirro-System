# Plan Técnico: Feature 010 — Temporizador de Descanso y Última Marca en Vivo

## 1. Capa de Datos (Sin nuevas tablas SQL)
- Reutiliza `getHistorialAlumno(idAlumno)` (`registros_rutina` + `detalle_series`, ya indexada por `(id_alumno, fecha_realizacion DESC, id DESC)` en migración `007`) con paridad 100% entre `mockAdapter` y `supabaseAdapter`.
- Se agrega utilidad pura `workspace/frontend/src/features/training/utils/lastMarkUtils.js`:
  - `extractLastMarksByEjercicio(historial)`: construye un mapa por `id_ejercicio` con la última sesión, mejor/última serie y lookup por `numero_serie`.
  - `formatLastMarkLabel(mark)` y `formatTimerSeconds(seconds)`.

## 2. Hook del Temporizador (`useRestTimer.js`)
- `workspace/frontend/src/features/training/hooks/useRestTimer.js`:
  - Usa `endTimeRef` (`Date.now()`) + intervalo corto (`250ms`) para precisión real en móviles.
  - Persiste `defaultDuration` (`45`..`600`, default `90s`), `soundEnabled` y `autoStart` en `localStorage` con `try/catch`.
  - Alerta segura (`navigator.vibrate` + Web Audio API beep opcional en `try/catch`).

## 3. Componentes UI Mobile-First
- `RestTimerFloatingBar.jsx`: barra/píldora flotante compacta con presets (`45s`, `60s`, `90s`, `120s`), input personalizado, controles `±15s` / pausa / reset / sonido / auto-inicio y banner de descanso finalizado.
- `features/training/components/EjercicioCard.jsx`: badge de *"Última vez: Xr × Ykg"* cuando existe historial previo.
- `SerieInputModal.jsx`: referencia de la serie anterior + botón *"Cargar marca"* para sobrecarga progresiva en 1 toque.
- `PlanillaEntrenamientoPage.jsx`: carga paralela de rutinas + historial con guardia `active`, integración del temporizador y refresco de historial tras `commitBatch`.

## 4. Validación y Pruebas
- Tests unitarios de `lastMarkUtils` y `useRestTimer` (fake timers, pausa/reanudar, ±15s, alerta final).
- Tests de UI en `TemporizadorYUltimaMarca.test.jsx` y `PlanillaEntrenamientoPage.test.jsx`.
- Test de integración en vivo en `entrenamiento.supabase.test.js` verificando extracción de última marca desde `getHistorialByAlumno` en Docker Supabase.
- `/review`, `npm test`, `npm run test:supabase` y `npm run build`.
