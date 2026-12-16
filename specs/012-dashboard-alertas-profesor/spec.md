# Especificación: Feature 012 — Dashboard del Profesor con Alertas de Adherencia y Métricas Semanales

## Propósito
Potenciar la pantalla principal del profesor (`/profesor` — `ProfesorHome`) con un tablero operativo en tiempo real que muestre métricas clave de su cartera, alertas de alumnos con más de 7 días sin registrar entrenamientos (o sin sesiones aún), observaciones médicas activas y accesos rápidos de seguimiento.

## Requisitos Funcionales (Sintaxis EARS)

- **REQ-DSH-001 (Contrato Dual de Datos):** El servicio `dashboardService.fetchDashboardProfesor()` delegará a `getProvider().getDashboardProfesor()` con paridad estricta entre `mockAdapter` y `supabaseAdapter`, devolviendo la cartera de alumnos del profesor y las cabeceras de `registros_rutina` sin sobre-cargar `detalle_series`.
- **REQ-DSH-002 (Métricas Semanales KPI):** El dashboard calculará y mostrará 4 indicadores clave: total de alumnos activos, total de sesiones registradas en los últimos 7 días, cantidad de alumnos con alerta de adherencia (> 7 días sin entrenar o sin registros) y cantidad de alumnos activos con observaciones médicas registradas.
- **REQ-DSH-003 (Alertas de Adherencia y Contacto Rápido):** Para cada alumno activo con más de 7 días sin entrenar (o sin entrenamientos registrados), el panel mostrará su nombre, gimnasio, días de inactividad, acceso rápido a `/profesor/progreso` y enlace directo de WhatsApp si tiene teléfono cargado.
- **REQ-DSH-004 (Alertas Médicas Activas):** El panel listará a los alumnos activos que posean notas en `salud_enfermedades`, mostrando el detalle de la observación y acceso rápido a `/profesor/alumnos`.
- **REQ-DSH-005 (Resiliencia y Actualización):** El hook `useProfesorDashboard` gestionará estados de carga, error y recarga manual con guardia contra respuestas obsoletas tras desmontaje.
