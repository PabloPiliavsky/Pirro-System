# Especificación de Requisitos: 008 — Historial y Evolución Antropométrica (Peso, Altura e IMC)

## 1. Propósito y Alcance
Implementar el seguimiento histórico de mediciones físicas (`mediciones_antropometricas`) para los roles **Profesor** y **Alumno**, con gráficos interactivos en **Recharts**, sincronización automática con `perfil_alumno` y exportación como cuarta hoja del archivo Excel (`.xlsx`):
1. **Tabla Relacional y Sincronización Automática**: Nueva tabla `public.mediciones_antropometricas` con RLS estricto (solo el profesor crea/elimina; el alumno solo lee sus propias mediciones), trigger SQL que sincroniza la medición más reciente hacia `perfil_alumno` (`peso_kg`, `altura_cm`) y migración inicial automática desde los valores existentes de `perfil_alumno`.
2. **Paridad Dual (`mockAdapter` y `supabaseAdapter`)**: Mismos contratos `getMedicionesByAlumno(idPersona)`, `registrarMedicionAntropometrica(payload)` y `eliminarMedicionAntropometrica(idMedicion)`.
3. **Gráficos Interactivos con Recharts**: Evolución cronológica de **Peso (kg)** e **IMC** con tooltips detallados y cálculo de variación de peso respecto a la medición anterior.
4. **Acceso para Profesor y Alumno**:
   - **Profesor**: Visualización de gráfico + tabla + formulario de alta/eliminación en **Ficha Médica** (`/profesor/alumnos`) y en **`/profesor/progreso`**.
   - **Alumno**: Visualización en modo solo lectura en **`/alumno/perfil`**. Si `perfil.mostrar_imc === false`, se oculta el IMC (tanto en tarjetas como en el gráfico) mostrando únicamente la evolución de **Peso (kg)**.
5. **Hoja 4 en Exportación Excel (`.xlsx`)**: Nueva hoja opcional `Historial Antropométrico` con columnas seleccionables (`Fecha Medición`, `Peso (kg)`, `Altura (cm)`, `IMC`, `Variación Peso (kg)` y `Notas`).
6. **Modo de Entorno Confirmado (`Docker Gate`)**: **Modo B — Con Docker / Supabase Activo Ahora**.

---

## 2. Requisitos Funcionales y No Funcionales (Sintaxis EARS)

- **`REQ-ANT-001` (Ubiquitous — Modelo Relacional y Backfill Inicial)**:
  El esquema SQL **debe** definir `public.mediciones_antropometricas` (`id`, `id_persona`, `fecha_medicion`, `peso_kg`, `altura_cm`, `notas`, `created_at`) con índice compuesto `(id_persona, fecha_medicion DESC, id DESC)` y poblar automáticamente una medición inicial para cada alumno existente en `perfil_alumno` que posea `peso_kg` y `altura_cm`.

- **`REQ-ANT-002` (Ubiquitous — Seguridad RLS por Rol)**:
  Las políticas RLS de `mediciones_antropometricas` **deben** permitir `SELECT` al profesor o al alumno propietario (`id_persona = get_my_persona_id()`), y restringir `INSERT`, `UPDATE` y `DELETE` exclusivamente al rol `'profesor'`.

- **`REQ-ANT-003` (Event-Driven — Sincronización Automática con `perfil_alumno`)**:
  **CUANDO** se inserte, actualice o elimine una medición en `mediciones_antropometricas`, el sistema (mediante trigger PostgreSQL y lógica equivalente en `mockAdapter`) **debe** recalcular la medición más reciente (`ORDER BY fecha_medicion DESC, id DESC`) y actualizar `peso_kg` y `altura_cm` en `perfil_alumno`.

- **`REQ-ANT-004` (Unwanted Behavior — Validación de Medición)**:
  **SI** el profesor intenta registrar una medición con `peso_kg <= 0`, `altura_cm <= 0` o sin `fecha_medicion` válida, **ENTONCES** el sistema **debe** rechazar el guardado devolviendo un error estructurado `{ ok: false, error: { code: 'INVALID_ANTROPOMETRIA_DATA', message } }`.

- **`REQ-ANT-005` (Ubiquitous — Cálculo de IMC y Variación de Peso)**:
  El sistema **debe** calcular para cada medición su IMC (`peso_kg / (altura_cm / 100)^2` redondeado a 1 decimal) y la variación de peso (`variacion_peso_kg`) respecto a la medición cronológicamente anterior.

- **`REQ-ANT-006` (State-Driven — Privacidad del IMC en Vista Alumno)**:
  **MIENTRAS** `perfil.mostrar_imc` sea `false` en `/alumno/perfil`, el sistema **debe** ocultar cualquier valor numérico, serie o eje de IMC en el historial y gráfico, mostrando únicamente la evolución de **Peso (kg)**.

- **`REQ-ANT-007` (Ubiquitous — Gráficos Recharts en Ficha Médica, Progreso y Perfil)**:
  El componente de evolución antropométrica con **Recharts** **debe** renderizarse en:
  1. Modal **Ficha Médica** del profesor (`/profesor/alumnos`) con alta/eliminación de mediciones.
  2. Panel **`/profesor/progreso`** con visualización y registro rápido para el alumno seleccionado.
  3. Vista **`/alumno/perfil`** en modo solo lectura.

- **`REQ-ANT-008` (Ubiquitous — Hoja 4 en Exportación Excel `.xlsx`)**:
  El generador [excelBuilder.js](file:///c:/Users/pablo/Desktop/personal/Pirro-System/workspace/frontend/src/features/progreso-excel/utils/excelBuilder.js) y [ExcelExportModal.jsx](file:///c:/Users/pablo/Desktop/personal/Pirro-System/workspace/frontend/src/features/progreso-excel/components/ExcelExportModal.jsx) **deben** incorporar la 4ta hoja activable **`Historial Antropométrico`** con las columnas `Fecha Medición`, `Peso (kg)`, `Altura (cm)`, `IMC`, `Variación Peso (kg)` y `Notas`, sin exponer IDs internos.

- **`REQ-ANT-009` (Ubiquitous — Paridad Dual y Clean Code)**:
  `mockAdapter` y `supabaseAdapter` **deben** mantener paridad exacta de firmas y retornos (`contractParity.test.js`), respetando el límite orientativo de ~40 líneas por función y ~100 por archivo, sin punto y coma (`;`).
