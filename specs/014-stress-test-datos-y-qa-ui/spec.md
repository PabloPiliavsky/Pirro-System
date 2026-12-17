# Especificación: Feature 014 — Sobrecarga de Base de Datos (Seed Masivo) y QA Visual/Rendimiento a Escala

## Requisitos

- **REQ-STR-001 (Seed Masivo Supabase Local):** Proveer un script SQL idempotente (`workspace/supabase/stress_seed.sql`) que inserte datos de alto volumen en PostgreSQL local sin alterar `seed.sql` ni romper la reversibilidad mediante `npx supabase db reset`:
  - 8 gimnasios con equipamiento variado.
  - 80 ejercicios distribuidos en los 6 grupos musculares.
  - 60 alumnos (48 activos, 12 inactivos, ~20 con observaciones médicas).
  - 15 plantillas favoritas de rutinas.
  - ~180 rutinas semanales (3 días × 60 alumnos).
  - ~1.200 sesiones de entrenamiento (`registros_rutina`) con ~12.000+ series (`detalle_series`) para validar paginación >1000 filas, alertas de adherencia (>7 días / sin sesiones), Recharts y Excel.
  - ~300 mediciones antropométricas históricas.
- **REQ-STR-002 (Generador Stress Test en Modo Mock):** Proveer un generador determinístico (`generateStressDataset`) y un botón en `DevDataToolbar` para cargar el mismo volumen en modo Mock y restaurar la semilla original en 1 clic.
- **REQ-STR-003 (QA de Rendimiento y UI a Escala):** Verificar con tests automatizados y pruebas en vivo que el Dashboard del Profesor (paginación >1000 registros), filtros/buscadores, gráficos y exportación Excel funcionan con fluidez bajo carga masiva.
