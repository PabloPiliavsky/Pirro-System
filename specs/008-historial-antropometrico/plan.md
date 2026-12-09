# Plan Técnico y Arquitectura: 008 — Historial y Evolución Antropométrica

## 1. Base de Datos y Migración SQL (`workspace/supabase/migrations/`)
- Archivo: `20261204000001_historial_antropometrico.sql`
  - Tabla `public.mediciones_antropometricas` con constraints `CHECK (peso_kg > 0)` y `CHECK (altura_cm > 0)`.
  - Índice `idx_mediciones_persona_fecha` sobre `(id_persona, fecha_medicion DESC, id DESC)`.
  - RLS habilitado: `SELECT` para profesor o alumno propio; `INSERT/UPDATE/DELETE` solo para profesor.
  - Trigger `trg_sync_perfil_alumno_antropometria` (`AFTER INSERT OR UPDATE OR DELETE`) que sincroniza `perfil_alumno.peso_kg` y `perfil_alumno.altura_cm` con la medición más reciente.
  - Backfill automático de los registros actuales de `perfil_alumno`.

## 2. Capa de Servicios Dual (`workspace/frontend/src/services/`)
- `validators/antropometriaValidator.js`: Validación compartida entre `mockAdapter` y `supabaseAdapter`.
- `mockAdapter.js` + `mockSeedData.js`: Semilla inicial con historial realista para Martín Gómez y Lucía Fernández + sincronización automática en memoria/localStorage al crear o eliminar mediciones.
- `supabaseAdapter.js`: Consultas PostgREST sobre `mediciones_antropometricas` ordenadas por fecha descendente.
- `antropometriaService.js`: Fachada dual (`fetchMedicionesAlumno`, `crearMedicionAntropometrica`, `borrarMedicionAntropometrica`).
- `progresoService.js`: Incluye `mediciones` en `fetchReporteProgresoAlumno(idAlumno)` para alimentar `/profesor/progreso` y la Hoja 4 del Excel.

## 3. Módulo UI `src/features/antropometria/`
- `utils/antropometriaUtils.js`: Cálculo de IMC, enriquecimiento con `variacion_peso_kg`, y preparación de serie cronológica ascendente para **Recharts**.
- `hooks/useAntropometria.js`: Carga, alta y borrado de mediciones con callback opcional `onUpdated` para refrescar ficha padre.
- `components/AntropometriaChart.jsx`: Gráfico interactivo **Recharts** (`ResponsiveContainer`, `ComposedChart` / `LineChart` con eje dual Peso kg / IMC y tooltip oscuro corporativo; oculta IMC cuando `showImc={false}`).
- `components/AntropometriaForm.jsx`: Formulario compacto para que el profesor registre fecha (`dd/mm/yyyy` o calendario), peso, altura y notas.
- `components/AntropometriaHistoryList.jsx`: Tabla/lista cronológica con variación de peso (`+0.5 kg` / `-1.2 kg`) y botón de eliminar solo para el profesor.
- `components/AntropometriaPanel.jsx`: Contenedor reutilizable usado en **Ficha Médica**, **`/profesor/progreso`** y **`/alumno/perfil`**.

## 4. Integración con Excel (Feature 007)
- `excelColumnsConfig.js`: Agregar `ANTROPOMETRIA_COLUMNS` y `antropometria: true` en `createDefaultSheetsSelection()`.
- `excelRowProjectors.js` y `excelBuilder.js`: Agregar `buildAntropometriaSheetRows()` y la Hoja 4 `'Historial Antropométrico'`.
- `ExcelExportModal.jsx`: Actualizar `SHEETS_META` y el tab *"Ver Todas Juntas (4)"*.
