# Plan Técnico: Feature 012 — Dashboard del Profesor con Alertas y Métricas

## 1. Capa de Datos (Dual Provider)
- Sin nuevas tablas SQL: reutiliza `perfil_alumno` + `personas` + `gimnasios` + `registros_rutina` (ya indexada).
- `getDashboardProfesor()` en `mockAdapter.js` y `supabaseAdapter.js` + `src/services/dashboardService.js`.

## 2. Motor de Métricas Puro
- `workspace/frontend/src/features/dashboard/utils/dashboardMetrics.js`:
  - `buildProfesorDashboardMetrics({ alumnos, registros, referenceDate })`: calcula KPIs, `alertasAdherencia` (> 7 días o sin registros, ordenadas por prioridad) y `alertasMedicas` (alumnos activos con `salud_enfermedades`).

## 3. UI Operativa en `/profesor`
- `hooks/useProfesorDashboard.js`
- `components/DashboardKpiGrid.jsx`
- `components/AdherenciaAlertsCard.jsx`
- `components/MedicalAlertsCard.jsx`
- Actualización de `workspace/frontend/src/features/auth/pages/ProfesorHome.jsx`.

## 4. Validación y Pruebas
- Tests unitarios y de UI en `DashboardProfesor.test.jsx` + test en vivo en `supabaseAdapter.supabase.test.js` verificando `getDashboardProfesor()`.
- `/review`, `npm test`, `npm run test:supabase` y `npm run build`.
