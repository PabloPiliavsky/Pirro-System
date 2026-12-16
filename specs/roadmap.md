# Hoja de Ruta del Proyecto (Master Feature Roadmap) — Pirro-System

## Constitución de Referencia: [`docs/constitution.md`](file:///c:/Users/Pablo/Desktop/propulsa/Pirro-System/docs/constitution.md)

> **Regla Transversal de Ejecución (`Docker / Supabase Gate`)**:
> Al iniciar cualquiera de las features de esta hoja de ruta, el sistema consultará obligatoriamente si en ese momento se desea **ejecutar las pruebas contra Docker / Supabase en vivo** o si se trabajará **sin Docker (ejecutando los tests en modo `Mock` de inmediato y dejando las migraciones SQL y los tests `*.supabase.test.js` 100% escritos y preparados para ejecutarse cuando haya conexión con Docker/Supabase)**.

---

### Secuencia de Features Planificadas

1. **`specs/001-fundacion-dual-y-esquema/`**: Inicialización del Proyecto React, Esquema SQL Base y Proveedor Dual (`Mock` $\leftrightarrow$ `Supabase`)
   - **Propósito**:
     - Configurar `workspace/frontend/` (React 19 + Vite 8 + Tailwind CSS v4 + `shadcn/ui` + `Vitest`).
     - Definir en `workspace/supabase/migrations/` el esquema relacional completo (`usuarios` $\rightarrow$ `personas` con `rol` $\rightarrow$ `perfil_alumno`, `gimnasios`, `equipamiento`, `gimnasio_equipamiento`, `ejercicios`, `rutinas`, `rutina_ejercicios`, `registros_rutina`, `detalle_series`), las políticas **RLS** y la función RPC `guardar_entrenamiento_batch`, junto con `seed.sql`.
     - Implementar la capa `src/services/dataProvider.js` (`mockAdapter` con datos semilla en `localStorage` + `supabaseAdapter`) y la barra flotante de desarrollo (`DEV`) para alternar entre `MOCK` y `SUPABASE` o resetear semillas sin usar Docker.
   - **Dependencias**: Ninguna (Módulo Fundacional).

2. **`specs/002-autenticacion-y-roles/`**: Autenticación, Gestión de Sesión y Layouts Protegidos (`Profesor` vs `Alumno`)
   - **Propósito**:
     - Login unificado (por email o `nombre_usuario` / DNI) verificando `usuarios` + `personas.rol` y `estado`.
     - Guard de rutas protegidas (`ProtectedRoute`): redirección automática al Panel de Profesor (`ProfesorLayout` escritorio/móvil) o a la App del Alumno (`AlumnoLayout` 100% Mobile-First).
     - Perfil básico y cierre de sesión seguro.
   - **Dependencias**: `001-fundacion-dual-y-esquema`.

3. **`specs/003-gimnasios-y-ejercicios/`**: ABM de Gimnasios, Equipamiento y Catálogo de Ejercicios (Rol Profesor)
   - **Propósito**:
     - Creación, edición y baja lógica de `gimnasios` (nombre, dirección, horario, estado) y asignación de su `equipamiento` disponible (máquinas, pesos libres, accesorios con observaciones).
     - ABM del catálogo de `ejercicios` propios del profesor (nombre, grupo/s muscular/es, indicador de si requiere máquina/equipamiento específico, indicaciones y link de video opcional).
   - **Dependencias**: `002-autenticacion-y-roles`.

4. **`specs/004-gestion-alumnos/`**: ABM de Alumnos y Ficha Física/Médica (Rol Profesor)
   - **Propósito**:
     - Alta y edición de alumnos creando de forma encadenada su cuenta en `usuarios`, su identidad en `personas` (`rol = 'alumno'`) y su ficha en `perfil_alumno` (`id_gimnasio`, `altura_cm`, `peso_kg`, `salud_enfermedades`, `fecha_ingreso`, `fecha_nacimiento`, `cantidad_dias_rutina`, `comentario`), sin cerrar la sesión activa del profesor.
     - Baja lógica (`estado = false`) conservando todo el historial de rutinas y entrenamientos.
   - **Dependencias**: `003-gimnasios-y-ejercicios`.

5. **`specs/005-constructor-rutinas/`**: Armador de Rutinas Semanales por Alumno y Día (Rol Profesor)
   - **Propósito**:
     - Creación y edición de las rutinas semanales propias de cada alumno según su `cantidad_dias_rutina` (ej. Día 1, Día 2, Día 3) asignándoles un nombre personalizado.
     - Selección ordenada de ejercicios del catálogo configurando `series_objetivo`, `repeticiones_objetivo` y `notas_profesor`.
     - Asistente inteligente de equipamiento: advertencia visual si el profesor selecciona un ejercicio que requiere una máquina que no figura en el gimnasio al que asiste ese alumno.
   - **Dependencias**: `004-gestion-alumnos`.

6. **`specs/006-planilla-entrenamiento-alumno/`**: Planilla Interactiva Mobile-First, Modal por Serie y Guardado Local Batch (Rol Alumno)
   - **Propósito**:
     - Vista del alumno con sus rutinas asignadas por día de la semana y selector de `fecha_realizacion`.
     - Grilla interactiva donde cada ejercicio muestra tantas **columnas como series (`series_objetivo`)** debe cumplir.
     - **Modal interactivo por serie**: al tocar una celda de serie, el alumno visualiza las repeticiones objetivo e ingresa `repeticiones_realizadas`, `peso_utilizado` y `comentario_alumno` opcional.
     - **Sincronización Offline-First (`useRoutineLocalStorage`)**: cada serie se guarda instantáneamente en `localStorage` (0 llamadas a la base de datos durante el entrenamiento). Al presionar el botón **"Guardar"** de la planilla, se envía toda la sesión en una única transacción en lote (`guardar_entrenamiento_batch`).
   - **Dependencias**: `005-constructor-rutinas`.

7. **`specs/007-progreso-y-exportacion-excel/`**: Historial de Cargas del Alumno, Seguimiento y Exportación a Excel `.xlsx` (Rol Profesor)
   - **Propósito**:
     - Consulta histórica para el profesor de las planillas completadas por cada alumno (filtradas por fecha, rutina o ejercicio) viendo la evolución de pesos, repeticiones y comentarios.
     - Exportación directa a `.xlsx` (Excel) con hojas estructuradas: `Ficha del Alumno`, `Rutinas Semanales` e `Historial de Entrenamientos`.
   - **Dependencias**: `006-planilla-entrenamiento-alumno`.

8. **`specs/008-historial-antropometrico/`**: Historial y Evolución Antropométrica (Peso, Altura e IMC) (Rol Profesor y Alumno)
   - **Propósito**:
     - Registro cronológico y seguimiento de mediciones físicas (`id_persona`, `fecha_medicion`, `peso_kg`, `altura_cm`, notas/observaciones) sin sobreescribir el historial histórico.
     - Sincronización automática del valor más reciente en `perfil_alumno` para mantener la ficha actual e IMC base coherentes.
     - Gráficos interactivos de evolución temporal de peso corporal e IMC accesibles tanto en el modal de ficha del profesor, en `/profesor/progreso` como en el perfil del alumno (`/alumno/perfil`).
     - Incorporación de la hoja "Historial Antropométrico" en el generador de reportes `.xlsx` construido en la Feature 007.
   - **Dependencias**: `004-gestion-alumnos` y `007-progreso-y-exportacion-excel`.

9. **`specs/009-imagenes-ejercicios/`**: Imágenes Demostrativas en Catálogo de Ejercicios y Planilla de Entrenamiento (Rol Profesor y Alumno)
   - **Propósito**:
     - Permitir al profesor anexar una imagen demostrativa a cada ejercicio del catálogo (subida a Supabase Storage con paridad en modo Mock / data URL o enlace).
     - Visualizar la imagen de referencia del ejercicio tanto en el catálogo (`/profesor/ejercicios`), el constructor de rutinas (`/profesor/rutinas`) como en la planilla interactiva del alumno (`/alumno/rutinas`) para guiar la técnica de ejecución.
   - **Dependencias**: `003-gimnasios-y-ejercicios` y `006-planilla-entrenamiento-alumno`.

10. **`specs/010-temporizador-y-ultima-marca/`**: Temporizador de Descanso entre Series y Referencia de "Última Marca" en Vivo (Rol Alumno)
    - **Propósito**:
      - Cronómetro de descanso flotante entre series (`45s`, `60s`, `90s`, `120s` o personalizado) con alerta visual/vibración/sonido suave al confirmar cada serie en la planilla móvil sin salir de la aplicación.
      - Referencia automática de la última marca registrada (*"Última vez: 10r × 32.5kg"*) en cada tarjeta de ejercicio y dentro de `SerieInputModal` para facilitar la sobrecarga progresiva.
    - **Dependencias**: `006-planilla-entrenamiento-alumno`.

11. **`specs/011-plantillas-rutinas-favoritas/`**: Plantillas de Rutinas Precargadas / Favoritas y Clonación (Rol Profesor)
    - **Propósito**:
      - Permitir al profesor guardar rutinas modelo como **plantillas precargadas o favoritas** (ej. *"Torso Fuerza Base"*, *"Piernas Hipertrofia"*) con sus ejercicios, series, repeticiones y notas.
      - Aplicar una plantilla en 1 clic a cualquier día de un alumno o clonar rutinas existentes manteniendo las advertencias de equipamiento del gimnasio del alumno.
    - **Dependencias**: `005-constructor-rutinas`.

12. **`specs/012-dashboard-alertas-profesor/`**: Dashboard del Profesor con Alertas de Adherencia y Métricas Semanales (Rol Profesor)
    - **Propósito**:
      - Potenciar `/profesor` (`ProfesorHome`) con un tablero operativo de alertas: alumnos que llevan más de 7 días sin registrar entrenamientos, alumnos con alertas médicas activas, total de sesiones registradas en la semana y accesos rápidos a su seguimiento.
    - **Dependencias**: `006-planilla-entrenamiento-alumno`, `007-progreso-y-exportacion-excel` y `008-historial-antropometrico`.

13. **`specs/013-hardening-produccion-y-pwa/`**: Hardening de Seguridad RLS, Optimización de Bundle, PWA y CI/CD (Puesta en Producción)
    - **Propósito**:
      - **Seguridad RLS**: Migración SQL final para eliminar las políticas temporales `*_dev_anon_read` del Stage 001 y auditar el aislamiento estricto por rol (`profesor` vs `alumno`).
      - **Optimización de Bundle**: Implementar `React.lazy()` en rutas y `manualChunks` en `vite.config.js` para separar librerías pesadas (`xlsx`, `recharts`) y acelerar la carga móvil en el gimnasio.
      - **PWA (Progressive Web App)**: Configurar `manifest.json` y Service Worker (`vite-plugin-pwa`) para instalar Pirro-System en la pantalla de inicio del celular y soportar uso offline.
      - **CI/CD y Keep-Alive**: Workflows de GitHub Actions para tests/build automáticos en cada PR y cron cada 72h para evitar la pausa de Supabase Free Tier.
    - **Dependencias**: Todas las features funcionales previas (`001` a `012`).

14. **`specs/014-stress-test-datos-y-qa-ui/`**: Sobrecarga de Base de Datos (Seed Masivo) y QA Visual/Rendimiento a Escala
    - **Propósito**:
      - Crear un generador/seed opcional de alto volumen (decenas de alumnos activos/inactivos, decenas de ejercicios en todos los grupos musculares, múltiples gimnasios, rutinas completas, historial extenso de entrenamientos y mediciones antropométricas) tanto para Mock como para Supabase local.
      - Auditar y pulir cómo responde la UI ante gran volumen de datos: filtros, buscadores, dropdowns, scroll, gráficos Recharts, exportación Excel y tiempos de respuesta.
    - **Dependencias**: `013-hardening-produccion-y-pwa` (o al cierre de las features funcionales).
