# Plan Técnico: Feature 014 — Sobrecarga de Base de Datos y QA a Escala

1. **Supabase Local (`workspace/supabase/stress_seed.sql`):**
   - Bloque `DO $$ ... $$` idempotente en PL/pgSQL que usa `generate_series` para poblar gimnasios, equipamiento, ejercicios, usuarios/personas/perfil_alumno (sin tocar `auth.users` existentes del seed), plantillas, rutinas, ~1.200 `registros_rutina` + `detalle_series` y ~300 `mediciones_antropometricas`.
   - Limpia previamente cualquier dato de stress previo (`[STRESS]`) para poder re-ejecutarse sin duplicar.
2. **Modo Mock (`workspace/frontend/src/services/mocks/stressDataset.js` + `mockAdapter.js` + `DevDataToolbar.jsx`):**
   - Generador puro `buildStressMockDatabase()` que produce el mismo volumen de entidades para `mockAdapter`.
   - Acción `loadStressMockDatabase()` en `mockAdapter.js` y botón **"Cargar Stress Test"** en `DevDataToolbar.jsx`.
3. **Verificación:**
   - Cargar `stress_seed.sql` en Docker Supabase local (`psql` vía `docker exec`).
   - Verificar conteos reales en Postgres y tiempo de respuesta de `getDashboardProfesor()` con >1000 registros.
   - Escribir test unitario `StressDataset.test.js` validando volúmenes y métricas del motor `buildProfesorDashboardMetrics`.
