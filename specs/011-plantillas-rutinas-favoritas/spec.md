# Especificación: Feature 011 — Plantillas de Rutinas Favoritas y Clonación

## Propósito
Permitir al profesor guardar rutinas modelo como plantillas reutilizables/favoritas (con sus ejercicios, series, repeticiones y notas) y aplicarlas o clonar rutinas existentes de otro alumno/día en 1 clic dentro del Constructor de Rutinas, conservando las advertencias automáticas de equipamiento del gimnasio del alumno destino.

## Requisitos Funcionales (Sintaxis EARS)

- **REQ-PLT-001 (Esquema Relacional y RLS):** El sistema almacenará `public.plantillas_rutina` y `public.plantilla_ejercicios` con políticas RLS estrictas (`TO authenticated`) que permitan lectura y escritura exclusivamente al profesor propietario (`rol = 'profesor'` y `id_profesor = get_my_persona_id()`), bloqueando cualquier acceso de alumnos o de otros profesores.
- **REQ-PLT-002 (Guardado Atómico RPC y Paridad Dual):** Al guardar una plantilla (`guardarPlantillaRutina`), el sistema validará que tenga nombre no vacío y al menos un ejercicio, y persistirá cabecera y ejercicios en una única transacción (`guardar_plantilla_rutina` RPC en Supabase y `mockPlantillasAdapter` en Mock) con paridad estricta de contratos.
- **REQ-PLT-003 (Guardar Día Actual como Plantilla):** Desde el Constructor de Rutinas (`/profesor/rutinas`), cuando el día activo tenga al menos un ejercicio, el profesor podrá guardarlo como plantilla indicando nombre, descripción opcional y si es favorita.
- **REQ-PLT-004 (Aplicar Plantilla en 1 Clic):** Desde el modal de Plantillas del Constructor de Rutinas, el profesor podrá buscar plantillas, ver sus ejercicios y aplicar cualquiera en 1 clic al día activo del alumno, cargando nombre y ejercicios completos para que el asistente de equipamiento evalúe inmediatamente compatibilidad con el gimnasio del alumno.
- **REQ-PLT-005 (Clonación de Rutinas Existentes):** Desde el mismo modal, el profesor podrá seleccionar otro alumno y día existente para clonar esa rutina al día activo actual en 1 clic.
- **REQ-PLT-006 (Eliminación de Plantillas):** El profesor podrá eliminar sus propias plantillas desde la biblioteca de plantillas.
