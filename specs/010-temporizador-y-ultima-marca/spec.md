# Especificación: Feature 010 — Temporizador de Descanso y Última Marca en Vivo

## Propósito
Mejorar la experiencia Mobile-First del alumno en el gimnasio incorporando un cronómetro de descanso flotante entre series (sin salir de la planilla ni perder el borrador offline) y la referencia automática de la última marca registrada en cada ejercicio y serie para facilitar la sobrecarga progresiva.

## Requisitos Funcionales (Sintaxis EARS)

- **REQ-TMR-001 (Presets y Duración Personalizada):** El temporizador de descanso ofrecerá accesos rápidos de `45s`, `60s`, `90s` y `120s`, además de un campo numérico personalizado (`10` a `600` segundos), persistiendo la duración preferida del alumno en `localStorage`.
- **REQ-TMR-002 (Precisión y Controles del Cronómetro):** Mientras el temporizador esté activo, calculará el tiempo restante usando marca temporal del reloj (`Date.now()`) para evitar deriva al bloquear la pantalla del celular, y permitirá pausar, reanudar, reiniciar y ajustar `±15s`.
- **REQ-TMR-003 (Inicio Automático al Confirmar Serie):** Cuando el alumno confirme una serie en `SerieInputModal` y el inicio automático esté habilitado, el temporizador comenzará automáticamente con la duración configurada sin perder el borrador local de series.
- **REQ-TMR-004 (Alerta al Finalizar Descanso):** Al llegar a `00:00`, el temporizador mostrará un estado visual destacado (*"¡Descanso terminado!"*), activará vibración suave si el dispositivo soporta `navigator.vibrate`, y emitirá un sonido breve opcional mediante Web Audio API (con botón para silenciar).
- **REQ-TMR-005 (Última Marca en Tarjeta de Ejercicio):** En cada `EjercicioCard` de la planilla (`/alumno/rutinas`), si existe historial previo para ese `id_ejercicio`, se mostrará la referencia de la última sesión registrada (ej. *"Última vez: 10r × 32.5kg"*).
- **REQ-TMR-006 (Última Marca en Modal de Serie y Autocarga):** Dentro de `SerieInputModal`, si existe marca previa para ese ejercicio (priorizando el mismo `numero_serie` de la última sesión), se mostrará la referencia y un botón de 1 toque (*"Cargar marca"*) para precargar repeticiones y peso en el formulario.
- **REQ-TMR-007 (Actualización Post-Batch y Paridad Dual):** Al guardar el entrenamiento en lote (`commitBatch`), la planilla refrescará el historial desde el proveedor activo (`mockAdapter` o `supabaseAdapter`) con guardia contra respuestas obsoletas, reflejando inmediatamente las nuevas marcas.
